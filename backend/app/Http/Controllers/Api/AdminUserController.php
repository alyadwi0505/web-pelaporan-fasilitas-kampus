<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->select(['id', 'name', 'nim', 'email', 'role', 'created_at'])
            ->withCount('reports')
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Daftar pengguna berhasil diambil.',
            'data' => $users,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'nim' => ['required', 'digits_between:8,15', Rule::unique('users', 'nim')->ignore($user->id)],
            'role' => ['required', 'string', Rule::in(['mahasiswa', 'admin'])],
        ]);

        if ($user->id === $request->user()->id && $validated['role'] !== 'admin') {
            return response()->json(['message' => 'Role akun admin yang sedang digunakan tidak dapat diturunkan.'], 422);
        }

        $user->update($validated);

        return response()->json([
            'message' => 'Data pengguna berhasil diperbarui.',
            'data' => $user->only(['id', 'name', 'nim', 'email', 'role', 'created_at']),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Akun admin yang sedang digunakan tidak dapat dihapus.'], 422);
        }
        if ($user->role === 'admin' && User::where('role', 'admin')->count() <= 1) {
            return response()->json(['message' => 'Admin terakhir tidak dapat dihapus.'], 422);
        }

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->reports()->delete();
            $user->delete();
        });

        return response()->json(['message' => 'Akun dan seluruh laporan milik pengguna berhasil dihapus.']);
    }
}
