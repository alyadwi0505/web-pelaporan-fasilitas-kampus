<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('category');
            $table->string('gedung');
            $table->string('lantai');
            $table->string('ruangan');
            $table->text('description');
            $table->string('photo_url')->nullable();
            $table->enum('status', [
                'Diajukan',
                'Diverifikasi',
                'Diproses',
                'Selesai',
            ])->default('Diajukan');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
