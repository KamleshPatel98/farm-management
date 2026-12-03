<?php

namespace App\Http\Controllers;

use App\Http\Requests\LabourAttendanceRequest;
use App\Models\Labour;
use App\Models\LabourAttendance;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LabourAttendanceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $attendances = LabourAttendance::query()
            ->with(['labour'])
            ->when($request->filled('status'), function ($query) use ($request) {
                $query->where('status', $request->status);
            })
            ->when($request->filled('labour_id'), function ($query) use ($request) {
                $query->where('labour_id', $request->labour_id);
            })
            ->when($request->filled('date'), function ($query) use ($request) {
                $query->whereDate('work_date', $request->date);
            })
            ->latest('work_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('LabourAttendances/Index', [
            'attendances' => $attendances,
            'labours'     => Labour::orderBy('name')->get(['id', 'name', 'mobile']),
            'filters'     => $request->only(['search', 'status', 'labour_id', 'date']),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('LabourAttendances/Create', [
            'labours' => Labour::select('id', 'name', 'mobile')->where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(LabourAttendanceRequest $request)
    {
        $data = $request->validated();

        // Fallback to the labour's default wage rate if not explicitly sent
        if (empty($data['wage_rate'])) {
            $labour = Labour::find($data['labour_id']);
            $data['wage_rate'] = $labour?->default_daily_wage ?? 0;
        }

        LabourAttendance::create([
            'user_id' => Auth::id(),
            ...$data,
        ]);

        return redirect()
            ->route('labour-attendances.index')
            ->with('success', 'Attendance recorded successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(LabourAttendance $labourAttendance)
    {
        return Inertia::render('LabourAttendances/Edit', [
            'attendance' => $labourAttendance,
            'labours'    => Labour::orderBy('name')->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(LabourAttendanceRequest $request, LabourAttendance $labourAttendance)
    {
        $labourAttendance->update($request->validated());

        return redirect()
            ->route('labour-attendances.index')
            ->with('success', 'Attendance updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(LabourAttendance $labourAttendance)
    {
        $labourAttendance->delete();

        return back()->with('success', 'Attendance deleted successfully.');
    }
}
