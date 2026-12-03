<?php

namespace App\Http\Controllers;

use App\Http\Requests\LabourPaymentRequest;
use App\Models\Labour;
use App\Models\LabourPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LabourPaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $payments = LabourPayment::query()
            ->with(['labour:id,name,mobile'])
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = '%' . $request->search . '%';

                $query->where(function ($q) use ($search) {
                    $q->where('reference_no', 'like', $search)
                        ->orWhere('notes', 'like', $search)
                        ->orWhereHas('labour', function ($lq) use ($search) {
                            $lq->where('name', 'like', $search)
                                ->orWhere('mobile', 'like', $search);
                        });
                });
            })
            ->when($request->filled('payment_type'), function ($query) use ($request) {
                $query->where('payment_type', $request->payment_type);
            })
            ->when($request->filled('payment_mode'), function ($query) use ($request) {
                $query->where('payment_mode', $request->payment_mode);
            })
            ->when($request->filled('labour_id'), function ($query) use ($request) {
                $query->where('labour_id', $request->labour_id);
            })
            ->when($request->filled('date'), function ($query) use ($request) {
                $query->whereDate('payment_date', $request->date);
            })
            ->latest('payment_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('LabourPayments/Index', [
            'payments' => $payments,
            'labours'  => Labour::orderBy('name')->get(['id', 'name', 'mobile']),
            'filters'  => $request->only([
                'search',
                'payment_type',
                'payment_mode',
                'labour_id',
                'date',
            ]),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $labours = Labour::select('id', 'name', 'mobile')
            ->where('is_active', true)
            ->withSum('attendances', 'total_amount')
            ->withSum('payments', 'amount')
            ->orderBy('name')
            ->get()
            ->map(function ($item) {
                $earned = (float) ($item->attendances_sum_total_amount ?? 0);
                $paid   = (float) ($item->payments_sum_amount ?? 0);

                $item->due_amount = round($earned - $paid, 2);

                return $item;
            });
        return Inertia::render('LabourPayments/Create', [
            'labours' => $labours,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(LabourPaymentRequest $request)
    {
        LabourPayment::create([
            'user_id' => Auth::id(),
            ...$request->validated(),
        ]);

        return redirect()
            ->route('labour-payments.index')
            ->with('success', 'Payment recorded successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(LabourPayment $labourPayment)
    {
        $labours = Labour::select('id', 'name', 'mobile')
            ->where('is_active', true)
            ->withSum('attendances', 'total_amount')
            ->withSum('payments', 'amount')
            ->orderBy('name')
            ->get()
            ->map(function ($item) {
                $earned = (float) ($item->attendances_sum_total_amount ?? 0);
                $paid   = (float) ($item->payments_sum_amount ?? 0);

                $item->due_amount = round($earned - $paid, 2);

                return $item;
            });

        return Inertia::render('LabourPayments/Edit', [
            'payment' => $labourPayment,
            'labours' => $labours
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(LabourPaymentRequest $request, LabourPayment $labourPayment)
    {
        $labourPayment->update($request->validated());

        return redirect()
            ->route('labour-payments.index')
            ->with('success', 'Payment updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(LabourPayment $labourPayment)
    {
        $labourPayment->delete();

        return back()->with('success', 'Payment deleted successfully.');
    }
}
