<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('productions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('field_crop_id')->constrained()->restrictOnDelete();
            $table->date('harvest_date');
            $table->decimal('quantity', 12, 3);
            $table->string('unit', 20); // kg, quintal, ton
            $table->string('quality')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['field_crop_id', 'harvest_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('productions');
    }
};
