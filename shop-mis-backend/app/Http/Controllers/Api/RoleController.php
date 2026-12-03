<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoleController extends Controller
{
    public function index(): JsonResponse
    {
        $roles = Role::query()
            ->with('permissions')
            ->withCount('users')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $roles,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules());

        $role = Role::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'is_full_access' => $validated['is_full_access'] ?? false,
        ]);

        $role->permissions()->sync(
            $validated['permission_ids'] ?? []
        );

        return response()->json([
            'success' => true,
            'message' => 'Role created successfully.',
            'data' => $role->load('permissions'),
        ], 201);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        $validated = $request->validate(
            $this->rules($role)
        );

        if ($this->wouldRemoveLastFullAccessRole($role, $validated)) {
            return response()->json([
                'success' => false,
                'message' => 'The last full access role cannot lose full access while it is assigned to active users.',
            ], 422);
        }

        $role->update([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'is_full_access' => $validated['is_full_access'] ?? false,
        ]);

        $role->permissions()->sync(
            $validated['permission_ids'] ?? []
        );

        return response()->json([
            'success' => true,
            'message' => 'Role updated successfully.',
            'data' => $role->fresh()->load('permissions'),
        ]);
    }

    public function destroy(Role $role): JsonResponse
    {
        if ($role->users()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'This role is assigned to users and cannot be deleted.',
            ], 422);
        }

        $role->permissions()->detach();
        $role->delete();

        return response()->json([
            'success' => true,
            'message' => 'Role deleted successfully.',
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function wouldRemoveLastFullAccessRole(Role $role, array $validated): bool
    {
        if (! $role->is_full_access || ($validated['is_full_access'] ?? false)) {
            return false;
        }

        if (! $role->users()->where('is_active', true)->exists()) {
            return false;
        }

        return ! User::query()
            ->where('is_active', true)
            ->whereHas(
                'role',
                fn ($query) => $query
                    ->where('is_full_access', true)
                    ->whereKeyNot($role->getKey())
            )
            ->exists();
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Role $role = null): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('roles', 'name')->ignore($role?->id),
            ],
            'description' => ['nullable', 'string', 'max:255'],
            'is_full_access' => ['sometimes', 'boolean'],
            'permission_ids' => ['sometimes', 'array'],
            'permission_ids.*' => ['integer', 'exists:permissions,id'],
        ];
    }
}
