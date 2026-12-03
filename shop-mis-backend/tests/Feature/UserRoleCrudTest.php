<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class UserRoleCrudTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    public function test_creates_a_role_with_permissions(): void
    {
        $view = Permission::create([
            'name' => 'customers.view',
            'label' => 'View Customers',
            'module' => 'customers',
            'action' => 'view',
        ]);

        $create = Permission::create([
            'name' => 'customers.create',
            'label' => 'Create Customers',
            'module' => 'customers',
            'action' => 'create',
        ]);

        $response = $this->postJson('/api/roles', [
            'name' => 'Cashier',
            'description' => 'Handles customer records',
            'is_full_access' => false,
            'permission_ids' => [$view->id, $create->id],
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Role created successfully.')
            ->assertJsonPath('data.name', 'Cashier')
            ->assertJsonCount(2, 'data.permissions');

        $this->assertDatabaseHas('permission_role', [
            'role_id' => $response->json('data.id'),
            'permission_id' => $view->id,
        ]);
    }

    public function test_creates_a_user_and_assigns_a_role(): void
    {
        $role = Role::create(['name' => 'Cashier']);

        $response = $this->postJson('/api/users', [
            'name' => 'Ahmad',
            'username' => 'ahmad',
            'email' => 'ahmad@shop.local',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role_id' => $role->id,
            'is_active' => true,
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.username', 'ahmad')
            ->assertJsonPath('data.role.name', 'Cashier');

        $this->assertDatabaseHas('users', [
            'username' => 'ahmad',
            'role_id' => $role->id,
            'is_active' => true,
        ]);
    }

    public function test_generates_an_email_when_it_is_not_provided(): void
    {
        $role = Role::create(['name' => 'Cashier']);

        $this->postJson('/api/users', [
            'name' => 'No Email User',
            'username' => 'noemail',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role_id' => $role->id,
        ])->assertCreated()
            ->assertJsonPath('data.email', 'noemail@shop.local');
    }

    public function test_rejects_duplicate_usernames(): void
    {
        $role = Role::create(['name' => 'Cashier']);

        User::create([
            'name' => 'Existing',
            'username' => 'existing',
            'email' => 'existing@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $this->postJson('/api/users', [
            'name' => 'Duplicate',
            'username' => 'existing',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role_id' => $role->id,
        ])->assertStatus(422)
            ->assertJsonValidationErrors('username');
    }

    public function test_updates_a_user_without_changing_the_password(): void
    {
        $roleA = Role::create(['name' => 'Cashier']);
        $roleB = Role::create(['name' => 'Manager']);

        $user = User::create([
            'name' => 'Old Name',
            'username' => 'staff',
            'email' => 'staff@shop.local',
            'password' => 'secret123',
            'role_id' => $roleA->id,
        ]);

        $password = $user->password;

        $this->putJson("/api/users/{$user->id}", [
            'name' => 'New Name',
            'username' => 'staff',
            'email' => 'staff@shop.local',
            'password' => '',
            'password_confirmation' => '',
            'role_id' => $roleB->id,
            'is_active' => false,
        ])->assertOk()
            ->assertJsonPath('data.name', 'New Name')
            ->assertJsonPath('data.role.name', 'Manager')
            ->assertJsonPath('data.is_active', false);

        $user->refresh();

        $this->assertSame($password, $user->password);
    }

    public function test_prevents_deleting_your_own_account(): void
    {
        $this->deleteJson("/api/users/{$this->apiUser->id}")
            ->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertModelExists($this->apiUser);
    }

    public function test_prevents_deleting_a_role_that_is_assigned_to_a_user(): void
    {
        $role = Role::create(['name' => 'Assigned Role']);

        User::create([
            'name' => 'Assigned User',
            'username' => 'assigned',
            'email' => 'assigned@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $this->deleteJson("/api/roles/{$role->id}")
            ->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertModelExists($role);
    }

    public function test_deletes_a_user_and_then_the_role(): void
    {
        $role = Role::create(['name' => 'Temporary Role']);

        $user = User::create([
            'name' => 'Temporary User',
            'username' => 'temporary',
            'email' => 'temporary@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $this->deleteJson("/api/users/{$user->id}")
            ->assertOk()
            ->assertJsonPath('message', 'User deleted successfully.');

        $this->assertModelMissing($user);

        $this->deleteJson("/api/roles/{$role->id}")
            ->assertOk()
            ->assertJsonPath('message', 'Role deleted successfully.');

        $this->assertModelMissing($role);
    }

    public function test_lists_users_and_roles_with_relations(): void
    {
        $role = Role::create(['name' => 'Cashier']);

        User::create([
            'name' => 'Listed User',
            'username' => 'listed',
            'email' => 'listed@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
        ]);

        $this->getJson('/api/users')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Listed User')
            ->assertJsonPath('data.0.role.name', 'Cashier');

        $this->getJson('/api/roles')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Cashier')
            ->assertJsonPath('data.0.users_count', 1);
    }

    public function test_permissions_index_returns_all_permissions(): void
    {
        Permission::create([
            'name' => 'sales.view',
            'label' => 'View Sales',
            'module' => 'sales',
            'action' => 'view',
        ]);

        Permission::create([
            'name' => 'sales.create',
            'label' => 'Create Sales',
            'module' => 'sales',
            'action' => 'create',
        ]);

        $this->getJson('/api/permissions')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'sales.view');
    }

    public function test_limited_role_cannot_manage_users(): void
    {
        $role = Role::create(['name' => 'Limited']);

        $role->permissions()->attach(
            Permission::create([
                'name' => 'sales.view',
                'label' => 'View Sales',
                'module' => 'sales',
                'action' => 'view',
            ])
        );

        $limited = User::create([
            'name' => 'Limited User',
            'username' => 'limited',
            'email' => 'limited@shop.local',
            'password' => 'secret123',
            'role_id' => $role->id,
            'is_active' => true,
        ]);

        Sanctum::actingAs($limited);

        $this->getJson('/api/users')->assertForbidden();
        $this->postJson('/api/roles', ['name' => 'Blocked'])->assertForbidden();
    }

    public function test_prevents_demoting_the_last_full_access_user(): void
    {
        $limited = Role::create(['name' => 'Limited']);

        $this->putJson("/api/users/{$this->apiUser->id}", [
            'name' => $this->apiUser->name,
            'username' => $this->apiUser->username,
            'email' => $this->apiUser->email,
            'role_id' => $limited->id,
            'is_active' => true,
        ])->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertSame(
            $this->apiUser->role_id,
            $this->apiUser->fresh()->role_id
        );
    }

    public function test_allows_demoting_when_another_full_access_user_exists(): void
    {
        $fullAccessRole = Role::create([
            'name' => 'Second Administrator',
            'is_full_access' => true,
        ]);

        User::create([
            'name' => 'Second Admin',
            'username' => 'second-admin',
            'email' => 'second-admin@shop.local',
            'password' => 'secret123',
            'role_id' => $fullAccessRole->id,
            'is_active' => true,
        ]);

        $limited = Role::create(['name' => 'Limited']);

        $this->putJson("/api/users/{$this->apiUser->id}", [
            'name' => $this->apiUser->name,
            'username' => $this->apiUser->username,
            'email' => $this->apiUser->email,
            'role_id' => $limited->id,
            'is_active' => true,
        ])->assertOk()
            ->assertJsonPath('data.role.name', 'Limited');
    }

    public function test_prevents_removing_full_access_from_the_last_full_access_role(): void
    {
        $role = $this->apiUser->role;

        $this->putJson("/api/roles/{$role->id}", [
            'name' => $role->name,
            'description' => $role->description,
            'is_full_access' => false,
            'permission_ids' => [],
        ])->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertTrue($role->fresh()->is_full_access);
    }

    public function test_allows_removing_full_access_when_another_full_access_role_exists(): void
    {
        $otherRole = Role::create([
            'name' => 'Second Administrator',
            'is_full_access' => true,
        ]);

        User::create([
            'name' => 'Second Admin',
            'username' => 'second-admin',
            'email' => 'second-admin@shop.local',
            'password' => 'secret123',
            'role_id' => $otherRole->id,
            'is_active' => true,
        ]);

        $role = $this->apiUser->role;

        $this->putJson("/api/roles/{$role->id}", [
            'name' => $role->name,
            'description' => $role->description,
            'is_full_access' => false,
            'permission_ids' => [],
        ])->assertOk()
            ->assertJsonPath('data.is_full_access', false);
    }
}
