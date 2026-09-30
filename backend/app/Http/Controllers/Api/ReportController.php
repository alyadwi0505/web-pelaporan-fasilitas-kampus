<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'max:255'],
            'gedung' => ['required', 'string', 'max:255'],
            'lantai' => ['required', 'string', 'max:255'],
            'ruangan' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
        ]);

        $photoPath = $request->file('photo')->store('reports', 'public');

        $report = $request->user()->reports()->create([
            'category' => $validated['category'],
            'gedung' => $validated['gedung'],
            'lantai' => $validated['lantai'],
            'ruangan' => $validated['ruangan'],
            'description' => $validated['description'],
            'photo_url' => $photoPath,
            'status' => 'Diajukan',
        ]);

        return response()->json([
            'message' => 'Laporan berhasil dibuat.',
            'data' => $this->formatReport($report, $request),
        ], 201);
    }

    public function myReports(Request $request): JsonResponse
    {
        $reports = $request->user()
            ->reports()
            ->latest()
            ->get()
            ->map(fn(Report $report) => $this->formatReport($report, $request))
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
            'category' => $report->category,
            'gedung' => $report->gedung,
            'lantai' => $report->lantai,
            'ruangan' => $report->ruangan,
            'description' => $report->description,
            'photo_url' => $report->photo_url
                ? $request->getSchemeAndHttpHost() . '/storage/' . $report->photo_url
                : null,
            'status' => $report->status,
            'created_at' => $report->created_at,
            'updated_at' => $report->updated_at,
        ];
    }
}
