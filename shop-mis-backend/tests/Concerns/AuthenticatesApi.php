<?php

namespace Tests\Concerns;

use App\Models\Role;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

trait AuthenticatesApi
{
    protected User $apiUser;

    protected function setUp(): void
    {
        parent::setUp();

        $role = Role::create([
            'name' => 'Test Administrator',
            'is_full_access' => true,
        ]);

        $this->apiUser = User::create([
            'name' => 'Test Administrator',
            'username' => 'test-admin',
            'email' => 'test-admin@shop.local',
            'password' => 'password',
            'role_id' => $role->id,
            'is_active' => true,
        ]);

        Sanctum::actingAs($this->apiUser);
    }
}
