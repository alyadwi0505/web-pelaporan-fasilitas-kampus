<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;

class RegisterController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'nim' => ['required', 'digits_between:8,15', 'unique:users,nim'],
            'email' => ['nullable', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::min(8)],
            'password_confirmation' => ['required', 'same:password'],
        ]);

        // Email opsional; untuk registrasi NIM, buat alamat internal yang unik.
        if (empty($validated['email'])) {
            $validated['email'] = $validated['nim'] . '@nim.silafas.local';
        }

        // Password di-hash oleh cast "hashed" pada model User.
        // Role tidak diterima dari request; database menetapkan default "mahasiswa".
        unset($validated['password_confirmation']);
        $user = User::create($validated);
        $user->refresh();

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ], 201);
    }
}
