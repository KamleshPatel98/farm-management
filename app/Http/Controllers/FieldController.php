<?php

namespace App\Http\Controllers;

use App\Http\Requests\FieldRequest;
use App\Models\Farm;
use App\Models\Field;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class FieldController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $fields = Field::with('farm:id,name')
            ->when($request->name != null, function ($query) use ($request) {
                $query->where('name', 'like', '%' . $request->name . '%');
            })
            ->when($request->farm_id != null, function ($query) use ($request) {
                $query->where('farm_id', 'like', '%' . $request->farm_id . '%');
            })
            ->when($request->status !== null, function ($query) use ($request) {
                $query->where('status', $request->status);
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $farms = Farm::select('id', 'name')->get();

        return Inertia::render('Fields/Index', [
            'fields' => $fields,
            'farms'  => $farms
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $farms = Farm::where('status', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        if ($farms->isEmpty()) {
            return to_route('farms.index')
                ->with('error', 'Please create an active farm before adding a field.');
        }

        return Inertia::render('Fields/Create', [
            'farms' => $farms,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(FieldRequest $request)
    {
        Field::create([
            ...$request->validated(),
            'user_id' => Auth::id(),
        ]);

        return to_route('fields.index')
            ->with('success', 'Field created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Request $request, Field $field)
    {
        $farms = Farm::orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Fields/Edit', [
            'field' => $field,
            'farms' => $farms,
        ]);
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(FieldRequest $request, Field $field)
    {
        $field->update($request->validated());

        return to_route('fields.index')
            ->with('success', 'Field updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Field $field)
    {
        $field->delete();

        return to_route('fields.index')
            ->with('success', 'Field deleted successfully.');
    }
}
