<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductionRequest;
use App\Models\FieldCrop;
use App\Models\Production;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->search;

        $productions = Production::with([
            'fieldCrop:id,field_id,crop_id',
            'fieldCrop.field:id,farm_id,name',
            'fieldCrop.field.farm:id,name',
            'fieldCrop.crop:id,name',
        ])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('quality', 'like', "%{$search}%")
                        ->orWhere('unit', 'like', "%{$search}%")
                        ->orWhere('notes', 'like', "%{$search}%")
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
            ->when($request->field_crop_id, function ($query) use ($request) {
                $query->where('field_crop_id', $request->field_crop_id);
            })
            ->when($request->unit, function ($query) use ($request) {
                $query->where('unit', $request->unit);
            })
            ->when($request->from && $request->to, function ($query) use ($request) {
                $query->whereBetween('harvest_date', [$request->from, $request->to]);
            })
            ->latest('harvest_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Productions/Index', [
            'productions' => $productions,
            'fieldCrops' => $this->getFieldCrops(),
            'units' => $this->getUnits(),
            'filters' => $request->only(['search', 'field_crop_id', 'unit', 'from', 'to']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $fieldCrops = $this->getFieldCrops();

        if ($fieldCrops->isEmpty()) {
            return to_route('field-crops.index')
                ->with(
                    'error',
                    'Please create a field crop before recording a production entry.'
                );
        }

        return Inertia::render('Productions/Create', [
            'fieldCrops' => $fieldCrops,
            'units' => $this->getUnits(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ProductionRequest $request)
    {
        Production::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return to_route('productions.index')
            ->with('success', 'Production record created successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Production $production)
    {
        return Inertia::render('Productions/Edit', [
            'production' => $production,
            'fieldCrops' => $this->getFieldCrops(),
            'units' => $this->getUnits(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ProductionRequest $request, Production $production)
    {
        $production->update($request->validated());

        return to_route('productions.index')
            ->with('success', 'Production record updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Production $production)
    {
        $production->delete();

        return to_route('productions.index')
            ->with('success', 'Production record deleted successfully.');
    }

    /**
     * Fetch field crops with related field, farm, and crop labels.
     */
    private function getFieldCrops()
    {
        return FieldCrop::with([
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
    }

    private function getUnits()
    {
        return [
            // Weight
            'g'            => 'Gram (g)',
            'kg'           => 'Kilogram (kg)',
            'quintal'      => 'Quintal',
            'ton'          => 'Ton',

            // Liquid / Volume
            'ml'           => 'Milliliter (ml)',
            'lt'           => 'Liter (lt)',

            // Packaging / Count
            'piece'        => 'Piece / Nos',
            'packet'       => 'Packet',
            'bag'          => 'Bag / Bori',
            'box'          => 'Box / Peti',
            'crate'        => 'Crate (Plastic Jali)',
            'bundle'       => 'Bundle / Gaddi',
            'dozen'        => 'Dozen',
            'bottle'       => 'Bottle',
            'can'          => 'Can / Jerrycan',
            'drum'         => 'Drum',
            'trolley'      => 'Trolley',
        ];
    }
}
