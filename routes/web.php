<?php

use App\Http\Controllers\CropActivityController;
use App\Http\Controllers\CropController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExpenseCategoryController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\FarmController;
use App\Http\Controllers\FieldController;
use App\Http\Controllers\FieldCropController;
use App\Http\Controllers\IncomeCategoryController;
use App\Http\Controllers\IncomeController;
use App\Http\Controllers\LabourAttendanceController;
use App\Http\Controllers\LabourController;
use App\Http\Controllers\LabourPaymentController;
use App\Http\Controllers\LedgerController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProductionController;
use App\Http\Controllers\SaleController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return to_route('login');
    // return Inertia::render('Welcome', [
    //     'canLogin' => Route::has('login'),
    //     'canRegister' => Route::has('register'),
    //     'laravelVersion' => Application::VERSION,
    //     'phpVersion' => PHP_VERSION,
    // ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('farms', FarmController::class)->except(['show',]);
    Route::resource('fields', FieldController::class)->except(['show']);
    Route::resource('crops', CropController::class)->except(['show']);
    Route::resource('field-crops', FieldCropController::class)->except(['show']);
    Route::resource('crop-activities', CropActivityController::class)->except(['show']);
    Route::resource('labours', LabourController::class)->except(['show']);
    Route::resource('labour-attendances', LabourAttendanceController::class)->except(['show']);
    Route::resource('labour-payments', LabourPaymentController::class)->except(['show']);
    Route::resource('income-categories', IncomeCategoryController::class)->only(['index', 'store', 'update']);
    Route::resource('incomes', IncomeController::class)->except(['show']);
    Route::resource('expense-categories', ExpenseCategoryController::class)->only(['index', 'store', 'update']);
    Route::resource('expenses', ExpenseController::class)->except(['show']);
    Route::resource('productions', ProductionController::class);

    Route::resource('customers', CustomerController::class)->only(['index', 'store', 'update']);
    Route::resource('sales', SaleController::class);
    Route::get('sale-invoice/{sale}', [SaleController::class, 'invoicePdf'])->name('sales.invoice');
    Route::get('sale-receipt/{sale}', [SaleController::class, 'thermalPdf'])->name('sales.receipt');

    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('ledger', [LedgerController::class, 'index'])->name('ledger.index');
    Route::get('/ledger/pdf', [LedgerController::class, 'exportPdf'])->name('ledger.pdf');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__ . '/auth.php';
