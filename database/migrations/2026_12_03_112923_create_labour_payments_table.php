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
        Schema::create('labour_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('labour_id')->constrained()->cascadeOnDelete();
            $table->date('payment_date');
            $table->enum('payment_type', ['advance', 'wage', 'liquor', 'bonus', 'settlement'])->default('wage');
            $table->decimal('amount', 10, 2);
            $table->string('payment_mode', 30)->default('cash');
            $table->string('reference_no')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['labour_id', 'payment_date']);
            $table->index(['user_id', 'payment_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('labour_payments');
    }
};
