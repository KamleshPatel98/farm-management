<?php

namespace App\Http\Controllers;

use App\Http\Requests\ExpenseRequest;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\FieldCrop;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExpenseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;

        $expenses = Expense::with([
            'category:id,name',
            'fieldCrop:id,field_id,crop_id',
            'fieldCrop.field:id,farm_id,name',
            'fieldCrop.field.farm:id,name',
            'fieldCrop.crop:id,name',
        ])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('vendor_name', 'like', "%{$search}%")
                        ->orWhere('reference_no', 'like', "%{$search}%")
                        ->orWhereHas('category', function ($catQuery) use ($search) {
                            $catQuery->where('name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('fieldCrop.crop', function ($cropQuery) use ($search) {
                            $cropQuery->where('name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('fieldCrop.field', function ($fieldQuery) use ($search) {
                            $fieldQuery->where('name', 'like', "%{$search}%")
                                ->orWhereHas('farm', function ($farmQuery) use ($search) {
                                    $farmQuery->where('name', 'like', "%{$search}%");
                                });
                        });
                });
            })
            ->when($request->expense_category_id, function ($query) use ($request) {
                $query->where('expense_category_id', $request->expense_category_id);
            })
            ->when($request->payment_mode, function ($query) use ($request) {
                $query->where('payment_mode', $request->payment_mode);
            })
            ->when($request->from && $request->to, function ($query) use ($request) {
                $query->whereBetween('expense_date', [$request->from, $request->to]);
            })
            ->latest('expense_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        $categories = ExpenseCategory::orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
            'categories' => $categories,
            'filters' => $request->only(['search', 'expense_category_id', 'payment_mode', 'from', 'to']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = ExpenseCategory::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        if ($categories->isEmpty()) {
            return to_route('expense-categories.index')
                ->with(
                    'error',
                    'Please create an expense category before recording an expense.'
                );
        }

        $fieldCrops = FieldCrop::with([
            'field:id,farm_id,name',
            'field.farm:id,name',
            'crop:id,name',
        ])
            ->latest()
            ->get([
                'id',
                'field_id',
                'crop_id',
            ]);

        return Inertia::render('Expenses/Create', [
            'categories' => $categories,
            'fieldCrops' => $fieldCrops,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ExpenseRequest $request)
    {
        Expense::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return to_route('expenses.index')
            ->with('success', 'Expense created successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Expense $expense)
    {
        $categories = ExpenseCategory::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        $fieldCrops = FieldCrop::with([
            'field:id,farm_id,name',
            'field.farm:id,name',
            'crop:id,name',
        ])
            ->latest()
            ->get([
                'id',
                'field_id',
                'crop_id',
            ]);

        return Inertia::render('Expenses/Edit', [
            'expense' => $expense,
            'categories' => $categories,
            'fieldCrops' => $fieldCrops,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ExpenseRequest $request, Expense $expense)
    {
        $expense->update($request->validated());

        return to_route('expenses.index')
            ->with('success', 'Expense updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Expense $expense)
    {
        $expense->delete();

        return to_route('expenses.index')
            ->with('success', 'Expense deleted successfully.');
    }
}
