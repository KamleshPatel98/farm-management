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
        Schema::create('sales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sale_type', 20)->default('customer'); // customer | mandi
            $table->string('buyer_name')->nullable(); // Mandi naam ya walk-in buyer
            $table->string('invoice_number')->unique();
            $table->date('sale_date');

            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('discount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->decimal('due_amount', 15, 2)->default(0);

            $table->string('payment_mode')->nullable();
            $table->enum('payment_status', ['pending', 'paid', 'partially'])->default('pending');

            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'sale_date']);
            $table->index(['user_id', 'sale_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sales');
    }
};
