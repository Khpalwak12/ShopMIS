<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DesignItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DesignItemController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => DesignItem::with('designType')->latest()->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateDesignItem($request);

        $designItem = DesignItem::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Designs created successfully.',
            'data' => $designItem->load('designType'),
        ], 201);
    }

    public function show(DesignItem $designItem): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $designItem->load('designType'),
        ]);
    }

    public function update(Request $request, DesignItem $designItem): JsonResponse
    {
        $validated = $this->validateDesignItem($request);

        $designItem->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Designs updated successfully.',
            'data' => $designItem->load('designType'),
        ]);
    }

    public function destroy(DesignItem $designItem): JsonResponse
    {
        $designItem->delete();

        return response()->json([
            'success' => true,
            'message' => 'Designs deleted successfully.',
        ]);
    }

    private function validateDesignItem(Request $request): array
    {
        return $request->validate([
            'design_type_id' => ['required', 'exists:designs,id'],
            'name' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);
    }
}
