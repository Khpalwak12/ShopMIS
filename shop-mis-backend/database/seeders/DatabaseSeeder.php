<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(PermissionSeeder::class);

        $adminRole = Role::query()
            ->where('name', 'Administrator')
            ->firstOrFail();

        $admin = User::query()->firstOrCreate(
            ['username' => 'admin'],
            [
                'name' => 'Administrator',
                'email' => 'admin@shop.local',
                'password' => 'admin123',
                'role_id' => $adminRole->id,
                'is_active' => true,
            ]
        );

        if (! $admin->role_id) {
            $admin->update(['role_id' => $adminRole->id]);
        }
    }
}
