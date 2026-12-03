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
        Schema::create('incomes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('income_category_id')->constrained()->restrictOnDelete();
            $table->foreignId('field_crop_id')->nullable()->constrained()->nullOnDelete();
            $table->date('income_date');
            $table->string('title');
            $table->decimal('amount', 12, 2);
            $table->string('source_name')->nullable();
            $table->string('payment_mode', 30)->default('cash');
            $table->string('reference_no')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index(['field_crop_id', 'income_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('incomes');
    }
};
