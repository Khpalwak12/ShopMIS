<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_returns_a_token_for_a_valid_user(): void
    {
        $role = Role::create([
            'name' => 'Administrator',
            'is_full_access' => true,
        ]);

        User::create([
            'name' => 'Admin User',
            'username' => 'admin',
            'email' => 'admin@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/auth/login', [
            'username' => 'admin',
            'password' => 'secret123',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.username', 'admin')
            ->assertJsonPath('data.user.role.name', 'Administrator')
            ->assertJsonPath('data.user.role.is_full_access', true)
            ->assertJsonStructure([
                'data' => [
                    'token',
                    'user' => [
                        'id',
                        'name',
                        'username',
                        'permissions',
                    ],
                ],
            ]);

        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_login_rejects_invalid_credentials(): void
    {
        $role = Role::create(['name' => 'Administrator']);

        User::create([
            'name' => 'Admin User',
            'username' => 'admin',
            'email' => 'admin@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $this->postJson('/api/auth/login', [
            'username' => 'admin',
            'password' => 'wrong-password',
        ])->assertStatus(422)
            ->assertJsonValidationErrors('username');
    }

    public function test_login_rejects_a_disabled_user(): void
    {
        $role = Role::create(['name' => 'Administrator']);

        User::create([
            'name' => 'Disabled User',
            'username' => 'disabled',
            'email' => 'disabled@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
            'is_active' => false,
        ]);

        $this->postJson('/api/auth/login', [
            'username' => 'disabled',
            'password' => 'secret123',
        ])->assertStatus(422)
            ->assertJsonValidationErrors('username');
    }

    public function test_protected_routes_require_authentication(): void
    {
        $this->getJson('/api/customers')->assertUnauthorized();
        $this->getJson('/api/dashboard')->assertUnauthorized();
        $this->getJson('/api/users')->assertUnauthorized();
    }

    public function test_me_returns_the_authenticated_user(): void
    {
        $role = Role::create([
            'name' => 'Sales Agent',
            'description' => 'Handles sales only',
        ]);

        $permission = Permission::create([
            'name' => 'sales.view',
            'label' => 'View Sales',
            'module' => 'sales',
            'action' => 'view',
        ]);

        $role->permissions()->attach($permission);

        $user = User::create([
            'name' => 'Sales Agent',
            'username' => 'sales',
            'email' => 'sales@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/auth/me');

        $response->assertOk()
            ->assertJsonPath('data.user.username', 'sales')
            ->assertJsonPath('data.user.role.name', 'Sales Agent')
            ->assertJsonPath('data.user.permissions', ['sales.view']);
    }

    public function test_role_permissions_restrict_write_access(): void
    {
        $role = Role::create(['name' => 'Viewer']);

        $role->permissions()->attach(
            Permission::create([
                'name' => 'customers.view',
                'label' => 'View Customers',
                'module' => 'customers',
                'action' => 'view',
            ])
        );

        $user = User::create([
            'name' => 'Viewer',
            'username' => 'viewer',
            'email' => 'viewer@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $token = $user->createToken('test')->plainTextToken;

        $this->assertFalse($user->hasPermission('customers.create'));
        $this->assertTrue($user->hasPermission('customers.view'));

        $this->withToken($token)
            ->getJson('/api/customers')
            ->assertOk();

        $this->withToken($token)
            ->postJson('/api/customers', ['name' => 'Blocked Customer'])
            ->assertForbidden();

        $this->withToken($token)
            ->getJson('/api/sales')
            ->assertForbidden();
    }

    public function test_logout_revokes_the_current_token(): void
    {
        $role = Role::create(['name' => 'Administrator']);
        $user = User::create([
            'name' => 'Admin User',
            'username' => 'admin',
            'email' => 'admin@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $token = $user->createToken('test')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();
    }

    public function test_disabled_account_tokens_are_rejected(): void
    {
        $role = Role::create([
            'name' => 'Administrator',
            'is_full_access' => true,
        ]);

        $user = User::create([
            'name' => 'Disabled User',
            'username' => 'disabled-token',
            'email' => 'disabled-token@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
            'is_active' => false,
        ]);

        $token = $user->createToken('test')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/customers')
            ->assertUnauthorized();
    }
}
