<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AdminReportController extends Controller
{
    private const STATUSES = [
        'Diajukan',
        'Diverifikasi',
        'Diproses',
        'Selesai',
    ];

    public function index(Request $request): JsonResponse
    {
        $validator = Validator::make($request->query(), [
            'status' => ['sometimes', 'nullable', 'string', Rule::in(self::STATUSES)],
            'gedung' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Filter laporan tidak valid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $filters = $validator->validated();

        $reports = Report::query()
            ->with('user:id,name,email')
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['gedung'] ?? null, fn ($query, $gedung) => $query->where('gedung', $gedung))
            ->latest()
            ->get()
            ->map(fn (Report $report) => $this->formatReport($report, $request))
            ->values();

        return response()->json([
            'message' => 'Daftar seluruh laporan berhasil diambil.',
            'data' => $reports,
        ]);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'status' => ['required', 'string', Rule::in(self::STATUSES)],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Status laporan tidak valid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $report = Report::with('user:id,name,email')->find($id);

        if (! $report) {
            return response()->json([
                'message' => 'Laporan tidak ditemukan.',
            ], 404);
        }

        $report->update(['status' => $validator->validated()['status']]);
        $report->load('user:id,name,email');

        return response()->json([
            'message' => 'Status laporan berhasil diperbarui.',
            'data' => $this->formatReport($report, $request),
        ]);
    }

    private function formatReport(Report $report, Request $request): array
    {
        return [
            'id' => $report->id,
            'user_id' => $report->user_id,
            'category' => $report->category,
            'gedung' => $report->gedung,
            'lantai' => $report->lantai,
            'ruangan' => $report->ruangan,
            'description' => $report->description,
            'photo_url' => $report->photo_url
                ? $request->getSchemeAndHttpHost() . '/storage/' . $report->photo_url
                : null,
            'status' => $report->status,
            'user' => $report->user ? [
                'id' => $report->user->id,
                'name' => $report->user->name,
                'email' => $report->user->email,
            ] : null,
            'created_at' => $report->created_at,
            'updated_at' => $report->updated_at,
        ];
    }
}
