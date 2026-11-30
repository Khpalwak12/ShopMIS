<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Design;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DesignController extends Controller
{
    public function index()
    {
        $designs = Design::with(['factory', 'colors'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $designs,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'factory_id' => 'required|exists:factories,id',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:255|unique:designs,code',
            'notes' => 'nullable|string',
            'color_ids' => 'required|array|min:1',
            'color_ids.*' => 'integer|exists:colors,id',
        ]);

        $design = DB::transaction(function () use ($validated) {

            $design = Design::create([
                'factory_id' => $validated['factory_id'],
                'name' => $validated['name'],
                'code' => $validated['code'],
                'notes' => $validated['notes'] ?? null,
            ]);

            $design->colors()->sync($validated['color_ids']);

            return $design;
        });

        return response()->json([
            'success' => true,
            'message' => 'Design created successfully.',
            'data' => $design->load(['factory', 'colors']),
        ], 201);
    }

    public function show(Design $design)
    {
        $design->load(['factory', 'colors']);

        return response()->json([
            'success' => true,
            'data' => $design,
        ]);
    }

    public function update(Request $request, Design $design)
    {
        $validated = $request->validate([
            'factory_id' => 'required|exists:factories,id',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:255|unique:designs,code,' . $design->id,
            'notes' => 'nullable|string',
            'color_ids' => 'required|array|min:1',
            'color_ids.*' => 'integer|exists:colors,id',
        ]);

        DB::transaction(function () use ($validated, $design) {

            $design->update([
                'factory_id' => $validated['factory_id'],
                'name' => $validated['name'],
                'code' => $validated['code'],
                'notes' => $validated['notes'] ?? null,
            ]);

            $design->colors()->sync($validated['color_ids']);
        });

        return response()->json([
            'success' => true,
            'message' => 'Design updated successfully.',
            'data' => $design->fresh()->load(['factory', 'colors']),
        ]);
    }

    public function destroy(Design $design)
    {
        $design->delete();

        return response()->json([
            'success' => true,
            'message' => 'Design deleted successfully.',
        ]);
    }
}