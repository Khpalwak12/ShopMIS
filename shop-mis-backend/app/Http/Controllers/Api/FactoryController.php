<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Factory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FactoryController extends Controller
{
    public function index(): JsonResponse
    {
        $factories = Factory::latest()->get();

        return response()->json([
            'success' => true,
            'data' => $factories,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatedFactoryData($request);

        $factory = Factory::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Factory created successfully.',
            'data' => $factory,
        ], 201);
    }

    public function show(Factory $factory): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $factory,
        ]);
    }

    public function update(Request $request, Factory $factory): JsonResponse
    {
        $validated = $this->validatedFactoryData($request, $factory);

        $factory->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Factory updated successfully.',
            'data' => $factory->fresh(),
        ]);
    }

    public function destroy(Factory $factory): JsonResponse
    {
        if ($factory->stockEntries()->exists()) {
            return response()->json(
                [
                    'success' => false,
                    'message' => 'Factory cannot be deleted because it has stock entries.',
                ],
                422
            );
        }

        $factory->delete();

        return response()->json([
            'success' => true,
            'message' => 'Factory deleted successfully.',
        ]);
    }

    private function validatedFactoryData(Request $request, ?Factory $factory = null): array
    {
        $uniqueName = Rule::unique('factories', 'name');

        if ($factory !== null) {
            $uniqueName->ignore($factory->id);
        }

        return $request->validate([
            'name' => ['required', 'string', 'max:255', $uniqueName],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ], [
            'name.unique' => 'په یو نوم دوه Factories نشی زخیره کولای.',
        ]);
    }
}
