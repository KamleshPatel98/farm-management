<?php

namespace App\Http\Controllers;

use App\Http\Requests\IncomeCategoryRequest;
use App\Models\IncomeCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class IncomeCategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $categories = IncomeCategory::query()
            ->where('user_id', Auth::id())
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = '%' . $request->search . '%';

                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', $search)
                        ->orWhere('description', 'like', $search);
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                if ($request->status === 'active') {
                    $query->where('is_active', true);
                } elseif ($request->status === 'inactive') {
                    $query->where('is_active', false);
                }
            })
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('IncomeCategories/Index', [
            'categories' => $categories,
            'filters'    => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(IncomeCategoryRequest $request)
    {
        IncomeCategory::create([
            'user_id' => Auth::id(),
            ...$request->validated(),
        ]);

        return redirect()
            ->route('income-categories.index')
            ->with('success', 'Income category added successfully.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(IncomeCategoryRequest $request, IncomeCategory $incomeCategory)
    {
        abort_if($incomeCategory->user_id !== Auth::id(), 403);

        $incomeCategory->update($request->validated());

        return redirect()
            ->route('income-categories.index')
            ->with('success', 'Income category updated successfully.');
    }
}
