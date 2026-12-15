<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ReportController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $type = $request->input('type', Report::TYPE_FACILITY);
        $isFacility = $type === Report::TYPE_FACILITY;

        $validated = $request->validate([
            'type' => ['sometimes', 'required', 'string', Rule::in([Report::TYPE_FACILITY, Report::TYPE_COMPLAINT])],
            'category' => ['required', 'string', 'max:255'],
            'gedung' => [Rule::requiredIf($isFacility), 'nullable', 'string', 'max:255'],
            'lantai' => [Rule::requiredIf($isFacility), 'nullable', 'string', 'max:255'],
            'ruangan' => [Rule::requiredIf($isFacility), 'nullable', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'urgency' => ['sometimes', 'required', 'string', Rule::in(Report::URGENCIES)],
            'photo' => [Rule::requiredIf($isFacility), Rule::prohibitedIf(! $isFacility), 'nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
        ]);

        $photoPath = $request->file('photo')?->store('reports', 'public');
        abort_if($photoPath === false, 500, 'Foto gagal disimpan. Silakan coba lagi.');

        try {
            $report = $request->user()->reports()->create([
                'type' => $type,
                'category' => $validated['category'],
                'gedung' => $validated['gedung'] ?? null,
                'lantai' => $validated['lantai'] ?? null,
                'ruangan' => $validated['ruangan'] ?? null,
                'description' => $validated['description'],
                'urgency' => $validated['urgency'] ?? Report::DEFAULT_URGENCY,
                'photo_url' => $photoPath,
                'status' => 'Diajukan',
            ]);
        } catch (\Throwable $error) {
            if ($photoPath !== null) {
                Storage::disk('public')->delete($photoPath);
            }

            throw $error;
        }

        return response()->json([
            'message' => 'Laporan berhasil dibuat.',
            'data' => $this->formatReport($report, $request),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $report = DB::transaction(function () use ($request, $id) {
            $report = $this->editableComplaint($request, $id);
            $validated = $request->validate([
                'category' => ['sometimes', 'required', 'string', 'max:255'],
                'description' => ['sometimes', 'required', 'string'],
                'urgency' => ['sometimes', 'required', 'string', Rule::in(Report::URGENCIES)],
            ]);

            $report->update($validated);

            return $report;
        });

        return response()->json([
            'message' => 'Keluhan berhasil diperbarui.',
            'data' => $this->formatReport($report, $request),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::transaction(fn () => $this->editableComplaint($request, $id)->delete());

        return response()->json(['message' => 'Keluhan berhasil dibatalkan.']);
    }

    private function editableComplaint(Request $request, int $id): Report
    {
        $report = Report::query()->lockForUpdate()->findOrFail($id);
        abort_unless(
            $request->user()->role === 'mahasiswa' && $report->user_id === $request->user()->id,
            403,
            'Anda hanya dapat mengelola keluhan sendiri.'
        );
        abort_unless(
            $report->type === Report::TYPE_COMPLAINT && $report->status === 'Diajukan',
            422,
            'Hanya keluhan yang masih menunggu verifikasi yang dapat diubah atau dibatalkan.'
        );

        return $report;
    }

    public function myReports(Request $request): JsonResponse
    {
        $reports = $request->user()
            ->reports()
            ->latest()
            ->get()
            ->map(fn (Report $report) => $this->formatReport($report, $request))
            ->values();

        return response()->json([
            'message' => 'Daftar laporan berhasil diambil.',
            'data' => $reports,
        ]);
    }

    private function formatReport(Report $report, Request $request): array
    {
        return [
            'id' => $report->id,
            'user_id' => $report->user_id,
            'type' => $report->type,
            'category' => $report->category,
            'gedung' => $report->gedung,
            'lantai' => $report->lantai,
            'ruangan' => $report->ruangan,
            'description' => $report->description,
            'photo_url' => $report->photo_url
                ? $request->getSchemeAndHttpHost() . '/storage/' . $report->photo_url
                : null,
            'status' => $report->status,
            'admin_note' => $report->admin_note,
            'urgency' => $report->urgency,
            'created_at' => $report->created_at,
            'updated_at' => $report->updated_at,
        ];
    }
}
