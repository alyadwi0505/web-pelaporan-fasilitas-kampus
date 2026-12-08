<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reports', function (Blueprint $table) {
            $table->string('type', 20)->default('facility');
            $table->string('gedung')->nullable()->change();
            $table->string('lantai')->nullable()->change();
            $table->string('ruangan')->nullable()->change();
        });
    }

    public function down(): void
    {
        foreach (['gedung', 'lantai', 'ruangan'] as $column) {
            DB::table('reports')->whereNull($column)->update([$column => '']);
        }

        Schema::table('reports', function (Blueprint $table) {
            $table->dropColumn('type');
            $table->string('gedung')->nullable(false)->change();
            $table->string('lantai')->nullable(false)->change();
            $table->string('ruangan')->nullable(false)->change();
        });
    }
};
