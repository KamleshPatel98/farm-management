<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\Income;
use App\Models\LabourPayment;
use App\Models\Production;
use App\Models\Sale;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // 1. Summary totals
        $otherIncome   = (float) Income::sum('amount');
        $salesTotal    = (float) Sale::sum('total_amount');
        $salesPaid     = (float) Sale::sum('paid_amount');
        $salesDue      = (float) Sale::sum('due_amount');
        $labourExpense = (float) LabourPayment::sum('amount');
        $expense       = (float) Expense::sum('amount');

        $totalIncome  = $otherIncome + $salesTotal;
        $totalExpense = $labourExpense + $expense;
        $netProfit    = $totalIncome - $totalExpense;

        // 2. Last 6 months Income vs Expense graph data (includes LabourPayment in expense)
        $months = collect(range(5, 0))->map(
            fn($i) => now()->startOfMonth()->subMonths($i)->format('Y-m')
        );

        $incomeByMonth = Income::selectRaw("DATE_FORMAT(income_date, '%Y-%m') as ym, SUM(amount) as total")
            ->groupBy('ym')
            ->pluck('total', 'ym');

        $salesByMonth = Sale::selectRaw("DATE_FORMAT(sale_date, '%Y-%m') as ym, SUM(total_amount) as total")
            ->groupBy('ym')
            ->pluck('total', 'ym');

        $expenseByMonth = Expense::selectRaw("DATE_FORMAT(expense_date, '%Y-%m') as ym, SUM(amount) as total")
            ->groupBy('ym')
            ->pluck('total', 'ym');

        // Note: Agar LabourPayment table mein date column ka naam alag hai (jaise payment_date ya created_at),
        // to 'payment_date' ko apne actual column se replace karein.
        $labourByMonth = LabourPayment::selectRaw("DATE_FORMAT(payment_date, '%Y-%m') as ym, SUM(amount) as total")
            ->groupBy('ym')
            ->pluck('total', 'ym');

        $cashflowSeries = $months->map(function ($ym) use (
            $incomeByMonth,
            $salesByMonth,
            $expenseByMonth,
            $labourByMonth
        ) {
            return [
                'label'   => Carbon::createFromFormat('Y-m', $ym)->format('M'),
                'income'  => (float) ($incomeByMonth[$ym] ?? 0) + (float) ($salesByMonth[$ym] ?? 0),
                'expense' => (float) ($expenseByMonth[$ym] ?? 0) + (float) ($labourByMonth[$ym] ?? 0),
            ];
        })->values();

        // 3. Crop production records (for chart + table)
        $productions = Production::with('fieldCrop.crop')
            ->latest('harvest_date')
            ->latest('id')
            ->take(8)
            ->get()
            ->map(function ($p) {
                $cropName = optional(optional($p->fieldCrop)->crop)->name
                    ?? optional($p->fieldCrop)->name
                    ?? 'Crop #' . $p->field_crop_id;

                return [
                    'id'           => $p->id,
                    'crop_name'    => $cropName,
                    'harvest_date' => optional($p->harvest_date)->format('Y-m-d') ?? (string) $p->harvest_date,
                    'quantity'     => (float) $p->quantity,
                    'unit'         => $p->unit,
                    'quality'      => $p->quality,
                ];
            });

        // 4. Recent sales (for table)
        $recentSales = Sale::with('customer')
            ->latest('sale_date')
            ->latest('id')
            ->take(6)
            ->get()
            ->map(function ($s) {
                return [
                    'id'             => $s->id,
                    'invoice_number' => $s->invoice_number,
                    'buyer_name'     => $s->buyer_name ?: (optional($s->customer)->name ?? 'Walk-in Buyer'),
                    'sale_type'      => $s->sale_type,
                    'sale_date'      => optional($s->sale_date)->format('Y-m-d') ?? (string) $s->sale_date,
                    'total_amount'   => (float) $s->total_amount,
                    'paid_amount'    => (float) $s->paid_amount,
                    'due_amount'     => (float) $s->due_amount,
                    'payment_status' => $s->payment_status,
                ];
            });

        return Inertia::render('Dashboard', [
            'stats' => [
                'totalIncome'   => $totalIncome,
                'totalExpense'  => $totalExpense,
                'netProfit'     => $netProfit,
                'labourExpense' => $labourExpense,
                'salesTotal'    => $salesTotal,
                'salesPaid'     => $salesPaid,
                'salesDue'      => $salesDue,
            ],
            'cashflowSeries' => $cashflowSeries,
            'productions'    => $productions,
            'recentSales'    => $recentSales,
        ]);
    }
}
