<?php

namespace App\Http\Controllers;

use App\Http\Requests\IncomeRequest;
use App\Models\FieldCrop;
use App\Models\Income;
use App\Models\IncomeCategory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class IncomeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;

        $incomes = Income::where('user_id', auth()->id())
            ->with([
                'incomeCategory:id,name',
                'fieldCrop:id,field_id,crop_id',
                'fieldCrop.field:id,farm_id,name',
                'fieldCrop.field.farm:id,name',
                'fieldCrop.crop:id,name',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('source_name', 'like', "%{$search}%")
                        ->orWhere('reference_no', 'like', "%{$search}%")
                        ->orWhereHas('incomeCategory', function ($catQuery) use ($search) {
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
            ->when($request->income_category_id, function ($query) use ($request) {
                $query->where('income_category_id', $request->income_category_id);
            })
            ->when($request->payment_mode, function ($query) use ($request) {
                $query->where('payment_mode', $request->payment_mode);
            })
            ->when($request->from && $request->to, function ($query) use ($request) {
                $query->whereBetween('income_date', [$request->from, $request->to]);
            })
            ->latest('income_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();
        $categories = IncomeCategory::where('user_id', auth()->id())
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Incomes/Index', [
            'incomes' => $incomes,
            'categories' => $categories,
            'filters' => $request->only(['search', 'income_category_id', 'payment_mode', 'from', 'to']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $userId = auth()->id();

        $categories = IncomeCategory::orderBy('name')
            ->get(['id', 'name']);

        if ($categories->isEmpty()) {
            return to_route('income-categories.index')
                ->with(
                    'error',
                    'Please create an income category before recording an income.'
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

        return Inertia::render('Incomes/Create', [
            'categories' => $categories,
            'fieldCrops' => $fieldCrops,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(IncomeRequest $request)
    {
        Income::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return to_route('incomes.index')
            ->with('success', 'Income created successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Income $income)
    {
        $userId = auth()->id();

        $categories = IncomeCategory::orderBy('name')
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

        return Inertia::render('Incomes/Edit', [
            'income' => $income,
            'categories' => $categories,
            'fieldCrops' => $fieldCrops,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(IncomeRequest $request, Income $income)
    {
        $income->update($request->validated());

        return to_route('incomes.index')
            ->with('success', 'Income updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Income $income)
    {
        $income->delete();

        return to_route('incomes.index')
            ->with('success', 'Income deleted successfully.');
    }
}
