<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Design;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DesignController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Design::latest()->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $design = Design::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Designs Type created successfully.',
            'data' => $design,
        ], 201);
    }

    public function show(Design $design): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $design,
        ]);
    }

    public function update(Request $request, Design $design): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $design->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Designs Type updated successfully.',
            'data' => $design->fresh(),
        ]);
    }

    public function destroy(Design $design): JsonResponse
    {
        $design->delete();

        return response()->json([
            'success' => true,
            'message' => 'Designs Type deleted successfully.',
        ]);
    }
}
