<?php

namespace App\Http\Controllers;

use App\Models\Crop;
use App\Models\Customer;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalePayment;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class SaleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $sales = Sale::query()
            ->with([
                'customer:id,name,mobile',
                'items.crop:id,name',
                'payments:id,date,payment_mode,amount,sale_id'
            ])
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = '%' . $request->search . '%';

                $query->where(function ($q) use ($search) {
                    $q->where('invoice_number', 'like', $search)
                        ->orWhere('buyer_name', 'like', $search)
                        ->orWhereHas('customer', function ($cq) use ($search) {
                            $cq->where('name', 'like', $search)
                                ->orWhere('mobile', 'like', $search);
                        });
                });
            })
            ->when($request->filled('from_date'), function ($query) use ($request) {
                $query->whereDate('sale_date', '>=', $request->from_date);
            })
            ->when($request->filled('to_date'), function ($query) use ($request) {
                $query->whereDate('sale_date', '<=', $request->to_date);
            })
            ->when($request->filled('sale_type'), function ($query) use ($request) {
                if (in_array($request->sale_type, ['customer', 'mandi'], true)) {
                    $query->where('sale_type', $request->sale_type);
                }
            })
            ->when($request->filled('payment_status'), function ($query) use ($request) {
                $query->where('payment_status', $request->payment_status);
            })
            ->when($request->filled('customer_id'), function ($query) use ($request) {
                $query->where('customer_id', $request->customer_id);
            })
            ->latest('sale_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        $customers = Customer::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'mobile']);

        $crops = Crop::query()
            ->where('status', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Sales/Index', [
            'sales'     => $sales,
            'customers' => $customers,
            'crops'     => $crops,
            'filters'   => $request->only(['search', 'sale_type', 'payment_status', 'customer_id', 'from_date', 'to_date',]),
            'company'   => Auth::user()
        ]);
    }

    public function create()
    {
        $customers = Customer::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'mobile']);

        $crops = Crop::query()
            ->where('status', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Sales/Create', [
            'customers' => $customers,
            'crops'     => $crops,
            'units'     => config('constant.units')
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'sale_type'      => ['required', Rule::in(['customer', 'mandi'])],
            'customer_id'    => [
                'nullable',
                'required_if:sale_type,customer',
                Rule::exists('customers', 'id')->where('user_id', Auth::id()),
            ],
            'buyer_name'     => ['nullable', 'string', 'max:255'],
            'invoice_number' => ['required', 'string', 'max:100', 'unique:sales,invoice_number'],
            'sale_date'      => ['required', 'date'],
            'discount'       => ['nullable', 'numeric', 'min:0'],
            'paid_amount'    => ['nullable', 'numeric', 'min:0'],
            'payment_method' => ['nullable', 'string', 'max:30'],
            'payment_date'   => ['nullable', 'date'],
            'notes'          => ['nullable', 'string', 'max:1000'],

            'items_json'          => ['required', 'string'],
            'items'               => ['sometimes', 'array', 'min:1'],
            'items.*.crop_id'     => ['required_with:items', Rule::exists('crops', 'id')->where('user_id', Auth::id())],
            'items.*.quantity'    => ['required_with:items', 'numeric', 'gt:0'],
            'items.*.unit'        => ['required_with:items', 'string', 'max:20'],
            'items.*.rate'        => ['required_with:items', 'numeric', 'min:0'],
        ]);

        $rawItems = $this->parseAndValidateItems($request);
        if ($rawItems === null) {
            return back()->with('error', 'At least one valid item is required.');
        }

        try {
            // DB::transaction(function () use ($validated, $rawItems) {
            $subtotal  = 0;
            $itemsData = [];

            foreach ($rawItems as $item) {
                $qty    = (float) ($item['quantity'] ?? $item['qty'] ?? 0);
                $rate   = (float) ($item['rate'] ?? $item['price'] ?? 0);
                $amount = round($qty * $rate, 2);

                $subtotal += $amount;
                $itemsData[] = [
                    'crop_id'  => $item['crop_id'],
                    'quantity' => round($qty, 3),
                    'unit'     => $item['unit'] ?? 'kg',
                    'rate'     => round($rate, 2),
                    'amount'   => $amount,
                ];
            }

            $subtotal    = round($subtotal, 2);
            $discount    = min(round((float) ($validated['discount'] ?? 0), 2), $subtotal);
            $totalAmount = round(max(0, $subtotal - $discount), 2);
            $paidAmount  = min(round((float) ($validated['paid_amount'] ?? 0), 2), $totalAmount);
            $dueAmount   = round(max(0, $totalAmount - $paidAmount), 2);

            $paymentStatus = $this->resolvePaymentStatus($paidAmount, $dueAmount);

            $sale = Sale::create([
                'user_id'        => Auth::id(),
                'customer_id'    => $validated['sale_type'] === 'mandi' ? null : ($validated['customer_id'] ?? null),
                'sale_type'      => $validated['sale_type'],
                'buyer_name'     => $validated['buyer_name'] ?? null,
                'invoice_number' => $validated['invoice_number'],
                'sale_date'      => $validated['sale_date'],
                'subtotal'       => $subtotal,
                'discount'       => $discount,
                'total_amount'   => $totalAmount,
                'paid_amount'    => $paidAmount,
                'due_amount'     => $dueAmount,
                'payment_status' => $paymentStatus,
                'payment_mode' => $paidAmount > 0 ? ($validated['payment_method'] ?? 'cash') : null,
                'notes'          => $validated['notes'] ?? null,
            ]);

            $sale->items()->createMany($itemsData);

            if ($paidAmount > 0 && class_exists(SalePayment::class)) {
                SalePayment::create([
                    'sale_id'        => $sale->id,
                    'amount'         => $paidAmount,
                    'payment_mode' => $validated['payment_method'] ?? 'cash',
                    'date'   => $validated['payment_date'] ?? $validated['sale_date'],
                ]);
            }
            // });

            return back()->with('success', 'Sale created successfully.');
        } catch (\Throwable $ex) {
            Log::error('Sale create error', [
                'message' => $ex->getMessage(),
                'line'    => __LINE__,
            ]);

            return back()->with('error', 'Something went wrong while saving the sale.');
        }
    }

    public function edit(Sale $sale)
    {
        $sale->load([
            'items.crop:id,name',
        ]);

        $customers = Customer::query()
            ->where('user_id', Auth::id())
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'mobile']);

        $crops = Crop::query()
            ->where('user_id', Auth::id())
            ->where('status', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Sales/Create', [
            'sale'      => $sale,
            'customers' => $customers,
            'crops'     => $crops,
            'units'     => config('constant.units')
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Sale $sale)
    {
        $validated = $request->validate([
            'sale_type'      => ['required', Rule::in(['customer', 'mandi'])],
            'customer_id'    => [
                'nullable',
                'required_if:sale_type,customer',
                Rule::exists('customers', 'id')->where('user_id', Auth::id()),
            ],
            'buyer_name'     => ['nullable', 'string', 'max:255'],
            'invoice_number' => [
                'required',
                'string',
                'max:100',
                Rule::unique('sales', 'invoice_number')->ignore($sale->id),
            ],
            'sale_date'      => ['required', 'date'],
            'discount'       => ['nullable', 'numeric', 'min:0'],
            'new_payment'    => ['nullable', 'numeric', 'min:0'],
            'payment_method' => ['nullable', 'string', 'max:30'],
            'payment_date'   => ['nullable', 'date'],
            'notes'          => ['nullable', 'string', 'max:1000'],

            'items_json'          => ['required', 'string'],
            'items'               => ['sometimes', 'array', 'min:1'],
            'items.*.crop_id'     => ['required_with:items', Rule::exists('crops', 'id')->where('user_id', Auth::id())],
            'items.*.quantity'    => ['required_with:items', 'numeric', 'gt:0'],
            'items.*.unit'        => ['required_with:items', 'string', 'max:20'],
            'items.*.rate'        => ['required_with:items', 'numeric', 'min:0'],
        ]);

        $rawItems = $this->parseAndValidateItems($request);
        if ($rawItems === null) {
            return back()->with('error', 'At least one valid item is required.');
        }

        try {
            DB::transaction(function () use ($validated, $rawItems, $sale) {
                $subtotal  = 0;
                $itemsData = [];

                foreach ($rawItems as $item) {
                    $qty    = (float) ($item['quantity'] ?? $item['qty'] ?? 0);
                    $rate   = (float) ($item['rate'] ?? $item['price'] ?? 0);
                    $amount = round($qty * $rate, 2);

                    $subtotal += $amount;
                    $itemsData[] = [
                        'crop_id'  => $item['crop_id'],
                        'quantity' => round($qty, 3),
                        'unit'     => $item['unit'] ?? 'kg',
                        'rate'     => round($rate, 2),
                        'amount'   => $amount,
                    ];
                }

                $subtotal    = round($subtotal, 2);
                $discount    = min(round((float) ($validated['discount'] ?? 0), 2), $subtotal);
                $totalAmount = round(max(0, $subtotal - $discount), 2);

                $addedPayment = round((float) ($validated['new_payment'] ?? 0), 2);
                $paidAmount   = min(round((float) $sale->paid_amount + $addedPayment, 2), $totalAmount);
                $dueAmount    = round(max(0, $totalAmount - $paidAmount), 2);

                $paymentStatus = $this->resolvePaymentStatus($paidAmount, $dueAmount);

                $sale->update([
                    'customer_id'    => $validated['sale_type'] === 'mandi' ? null : ($validated['customer_id'] ?? null),
                    'sale_type'      => $validated['sale_type'],
                    'buyer_name'     => $validated['buyer_name'] ?? null,
                    'invoice_number' => $validated['invoice_number'],
                    'sale_date'      => $validated['sale_date'],
                    'subtotal'       => $subtotal,
                    'discount'       => $discount,
                    'total_amount'   => $totalAmount,
                    'paid_amount'    => $paidAmount,
                    'due_amount'     => $dueAmount,
                    'payment_status' => $paymentStatus,
                    'payment_mode' => $addedPayment > 0
                        ? ($validated['payment_method'] ?? $sale->payment_method ?? 'cash')
                        : $sale->payment_method,
                    'notes'          => $validated['notes'] ?? null,
                ]);

                $sale->items()->delete();
                $sale->items()->createMany($itemsData);

                if ($addedPayment > 0 && class_exists(SalePayment::class)) {
                    SalePayment::create([
                        'sale_id'        => $sale->id,
                        'amount'         => $addedPayment,
                        'payment_mode' => $validated['payment_method'] ?? 'cash',
                        'date'   => $validated['payment_date'] ?? now()->toDateString(),
                    ]);
                }
            });

            return back()->with('success', 'Sale updated successfully.');
        } catch (\Throwable $ex) {
            Log::error('Sale update error', [
                'message' => $ex->getMessage(),
                'line'    => __LINE__,
            ]);

            return back()->with('error', 'Something went wrong while updating the sale.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Sale $sale)
    {
        $sale->delete();

        return back()->with('success', 'Sale deleted successfully.');
    }

    /**
     * Parse items_json safely and validate each line item.
     */
    private function parseAndValidateItems(Request $request): ?array
    {
        $decoded = json_decode($request->input('items_json'), true);

        if (!is_array($decoded) || empty($decoded)) {
            return null;
        }

        validator(['items' => $decoded], [
            'items'            => ['required', 'array', 'min:1'],
            'items.*.crop_id'  => ['required', Rule::exists('crops', 'id')->where('user_id', Auth::id())],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.unit'     => ['required', 'string', 'max:20'],
            'items.*.rate'     => ['required', 'numeric', 'min:0'],
        ])->validate();

        return $decoded;
    }

    /**
     * Compute payment status from paid and due amounts.
     */
    private function resolvePaymentStatus(float $paidAmount, float $dueAmount): string
    {
        if ($paidAmount <= 0) {
            return 'pending';
        }

        if ($dueAmount <= 0) {
            return 'paid';
        }

        return 'partially';
    }

    public function invoicePdf(Sale $sale)
    {
        $sale->load([
            'customer:id,name,mobile',
            'user',
            'items.crop:id,name',
        ]);

        $pdf = Pdf::loadView('pdf.sale', [
            'sale' => $sale,
        ]);

        return $pdf->stream("invoice-{$sale->invoice_number}.pdf");
    }

    public function thermalPdf(Sale $sale)
    {
        $sale->load([
            'user',
            'customer:id,name,mobile',
            'items.crop:id,name',
        ]);

        $pdf = Pdf::loadView('pdf.sale-thermal', [
            'sale' => $sale,
        ]);

        return $pdf->stream("receipt-{$sale->invoice_number}.pdf");
    }
}
