<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\Income;
use App\Models\LabourPayment;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;

class LedgerController extends Controller
{
    public function index(Request $request)
    {
        $userId    = $request->user()->id;
        $search    = trim((string) $request->input('search', null));
        $type      = $request->input('type', null); // null | 'credit' | 'debit'
        $source    = $request->input('source', null); // null | 'income' | 'sale' | 'expense' | 'labour'
        $startDate = $request->input('start_date', null);
        $endDate   = $request->input('end_date', null);

        // 1. Incomes (Credit)
        $incomes = Income::with('incomeCategory')
            ->where('user_id', $userId)
            ->get()
            ->map(fn($item) => [
                'uid'          => 'INC-' . $item->id,
                'date'         => optional($item->income_date)->format('Y-m-d') ?? (string) $item->income_date,
                'source'       => 'income',
                'source_label' => 'Income',
                'title'        => $item->title,
                'party'        => $item->source_name ?: (optional($item->category)->name ?? '-'),
                'reference'    => $item->reference_no ?: '-',
                'payment_mode' => $item->payment_mode ?? 'cash',
                'credit'       => (float) $item->amount,
                'debit'        => 0.0,
                'sort_ts'      => strtotime((string) $item->income_date) ?: 0,
            ]);

        // 2. Sales (Credit - Paid Amount ya Total Amount; yahan Paid Amount cashflow ledger ke liye, aur Due note mein)
        $sales = Sale::with('customer')
            ->where('user_id', $userId)
            ->get()
            ->map(fn($item) => [
                'uid'          => 'SAL-' . $item->id,
                'date'         => optional($item->sale_date)->format('Y-m-d') ?? (string) $item->sale_date,
                'source'       => 'sale',
                'source_label' => ucfirst($item->sale_type) . ' Sale',
                'title'        => 'Invoice #' . $item->invoice_number . ($item->due_amount > 0 ? ' (Due: ₹' . number_format((float) $item->due_amount, 2) . ')' : null),
                'party'        => $item->buyer_name ?: (optional($item->customer)->name ?? 'Walk-in Buyer'),
                'reference'    => $item->invoice_number,
                'payment_mode' => $item->payment_mode ?? '-',
                'credit'       => (float) $item->total_amount,
                'debit'        => 0.0,
                'sort_ts'      => strtotime((string) $item->sale_date) ?: 0,
            ]);

        // 3. Expenses (Debit)
        $expenses = Expense::with('category')
            ->where('user_id', $userId)
            ->get()
            ->map(fn($item) => [
                'uid'          => 'EXP-' . $item->id,
                'date'         => optional($item->expense_date)->format('Y-m-d') ?? (string) $item->expense_date,
                'source'       => 'expense',
                'source_label' => 'Expense',
                'title'        => $item->title,
                'party'        => $item->vendor_name ?: (optional($item->category)->name ?? '-'),
                'reference'    => $item->reference_no ?: '-',
                'payment_mode' => $item->payment_mode ?? 'cash',
                'credit'       => 0.0,
                'debit'        => (float) $item->amount,
                'sort_ts'      => strtotime((string) $item->expense_date) ?: 0,
            ]);

        // 4. Labour Payments (Debit)
        // Note: Agar LabourPayment mein 'payment_date' ki jagah koi aur date column hai to yahan update karein
        $labours = LabourPayment::with('labour')
            ->where('user_id', $userId)
            ->get()
            ->map(function ($item) {
                $dateVal = $item->payment_date ?? $item->created_at;
                $dateStr = $dateVal instanceof \Carbon\Carbon ? $dateVal->format('Y-m-d') : substr((string) $dateVal, 0, 10);

                return [
                    'uid'          => 'LAB-' . $item->id,
                    'date'         => $dateStr,
                    'source'       => 'labour',
                    'source_label' => 'Labour Payment',
                    'title'        => $item->notes ?: 'Labour Wage Payment',
                    'party'        => optional($item->labour)->name ?? 'Labour #' . ($item->labour_id ?? $item->id),
                    'reference'    => $item->reference_no ?? '-',
                    'payment_mode' => $item->payment_mode ?? 'cash',
                    'credit'       => 0.0,
                    'debit'        => (float) $item->amount,
                    'sort_ts'      => strtotime($dateStr) ?: 0,
                ];
            });

        // Merge & sort chronologically (oldest first) to compute accurate running balance
        $allEntries = collect()
            ->concat($incomes)
            ->concat($sales)
            ->concat($expenses)
            ->concat($labours)
            ->sortBy('sort_ts')
            ->values();

        // Compute running balance across full history before pagination
        $runningBalance = 0.0;
        $allEntries = $allEntries->map(function ($row) use (&$runningBalance) {
            $runningBalance += ($row['credit'] - $row['debit']);
            $row['balance'] = $runningBalance;
            return $row;
        });

        // Apply filters
        $filtered = $allEntries->filter(function ($row) use ($search, $type, $source, $startDate, $endDate) {
            if ($type === 'credit' && $row['credit'] <= 0) {
                return false;
            }
            if ($type === 'debit' && $row['debit'] <= 0) {
                return false;
            }
            if ($source !== null && $row['source'] !== $source) {
                return false;
            }
            if ($startDate !== null && $row['date'] < $startDate) {
                return false;
            }
            if ($endDate !== null && $row['date'] > $endDate) {
                return false;
            }
            if ($search !== null) {
                $haystack = strtolower($row['title'] . ' ' . $row['party'] . ' ' . $row['reference'] . ' ' . $row['source_label']);
                if (!str_contains($haystack, strtolower($search))) {
                    return false;
                }
            }
            return true;
        });

        // Totals for filtered view
        $summary = [
            'totalCredit' => (float) $filtered->sum('credit'),
            'totalDebit'  => (float) $filtered->sum('debit'),
            'netBalance'  => (float) ($filtered->sum('credit') - $filtered->sum('debit')),
        ];

        // Latest entries on top for table display
        $asc = $filtered->values();

        $perPage = 10;
        $page    = LengthAwarePaginator::resolveCurrentPage();
        $items   = $asc->slice(($page - 1) * $perPage, $perPage)->values();

        $paginator = new LengthAwarePaginator(
            $items,
            $asc->count(),
            $perPage,
            $page,
            [
                'path'  => $request->url(),
                'query' => $request->query(),
            ]
        );

        return Inertia::render('Ledger/Index', [
            'entries' => $paginator,
            'summary' => $summary,
            'filters' => [
                'search'     => $search,
                'type'       => $type,
                'source'     => $source,
                'start_date' => $startDate,
                'end_date'   => $endDate,
            ],
        ]);
    }
}
