<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::firstOrNew([
            'email' => 'admin@example.com',
        ]);
        $admin->name = 'Admin Kampus';
        $admin->password = 'Admin123!';
        $admin->role = 'admin';
        $admin->save();

        $mahasiswa = User::firstOrNew([
            'email' => 'mahasiswa@example.com',
        ]);
        $mahasiswa->name = 'Mahasiswa Contoh';
        $mahasiswa->password = 'Mahasiswa123!';
        $mahasiswa->role = 'mahasiswa';
        $mahasiswa->save();
    }
}
