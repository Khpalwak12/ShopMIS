<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->with('role')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules());

        $validated['email'] = $this->resolveEmail($validated);
        $validated['is_active'] = $validated['is_active'] ?? true;

        $user = User::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'User created successfully.',
            'data' => $user->load('role'),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate(
            $this->rules($user)
        );

        if (blank($validated['password'] ?? null)) {
            unset($validated['password']);
        }

        $validated['email'] = $this->resolveEmail(
            $validated,
            $user
        );

        if ($request->user()->is($user) && ! ($validated['is_active'] ?? true)) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot disable your own account.',
            ], 422);
        }

        if ($this->wouldRemoveLastFullAccessUser($user, $validated)) {
            return response()->json([
                'success' => false,
                'message' => 'The last full access user must keep an active full access role.',
            ], 422);
        }

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully.',
            'data' => $user->fresh()->load('role'),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($request->user()->is($user)) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot delete your own account.',
            ], 422);
        }

        if (
            $user->role?->is_full_access &&
            User::query()
                ->where('is_active', true)
                ->whereHas('role', fn ($query) => $query->where('is_full_access', true))
                ->count() <= 1
        ) {
            return response()->json([
                'success' => false,
                'message' => 'The last full access user cannot be deleted.',
            ], 422);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?User $user = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'username' => [
                'required',
                'string',
                'max:50',
                'alpha_dash',
                Rule::unique('users', 'username')->ignore($user?->id),
            ],
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user?->id),
            ],
            'password' => [
                $user ? 'nullable' : 'required',
                'string',
                'min:8',
                'confirmed',
            ],
            'role_id' => [
                'required',
                Rule::exists('roles', 'id'),
            ],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function wouldRemoveLastFullAccessUser(User $user, array $validated): bool
    {
        if (! $this->isActiveFullAccessUser($user)) {
            return false;
        }

        $newRole = Role::query()->find($validated['role_id'] ?? null);
        $willRemainActive = $validated['is_active'] ?? $user->is_active;

        if ($willRemainActive && $newRole?->is_full_access) {
            return false;
        }

        return User::query()
            ->whereKeyNot($user->getKey())
            ->where('is_active', true)
            ->whereHas('role', fn ($query) => $query->where('is_full_access', true))
            ->doesntExist();
    }

    private function isActiveFullAccessUser(User $user): bool
    {
        return $user->is_active && (bool) $user->role?->is_full_access;
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function resolveEmail(array $validated, ?User $user = null): string
    {
        if (filled($validated['email'] ?? null)) {
            return $validated['email'];
        }

        if ($user && filled($user->email)) {
            return $user->email;
        }

        return $validated['username'].'@shop.local';
    }
}
