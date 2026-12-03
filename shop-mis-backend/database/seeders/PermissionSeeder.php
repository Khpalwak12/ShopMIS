<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    /**
     * Modules that expose create, update and delete permissions.
     *
     * @var array<string, string>
     */
    private const FULL_MODULES = [
        'factories' => 'Factories',
        'designs' => 'Designs Type',
        'design-items' => 'Designs',
        'colors' => 'Colors',
        'stock' => 'Stock',
        'sales' => 'Sales',
        'customers' => 'Customers',
        'payments' => 'Payments',
        'factory-payments' => 'Factory Payments',
        'expenses' => 'Expenses',
        'users' => 'Users',
        'roles' => 'Roles',
    ];

    /**
     * Modules that only expose the view permission.
     *
     * @var array<string, string>
     */
    private const VIEW_ONLY_MODULES = [
        'dashboard' => 'Dashboard',
        'reports' => 'Reports',
    ];

    public function run(): void
    {
        $actions = [
            'view' => 'View',
            'create' => 'Create',
            'update' => 'Update',
            'delete' => 'Delete',
        ];

        foreach (self::FULL_MODULES as $module => $label) {
            foreach ($actions as $action => $actionLabel) {
                Permission::updateOrCreate(
                    ['name' => "{$module}.{$action}"],
                    [
                        'label' => "{$actionLabel} {$label}",
                        'module' => $module,
                        'action' => $action,
                    ]
                );
            }
        }

        foreach (self::VIEW_ONLY_MODULES as $module => $label) {
            Permission::updateOrCreate(
                ['name' => "{$module}.view"],
                [
                    'label' => "View {$label}",
                    'module' => $module,
                    'action' => 'view',
                ]
            );
        }

        $adminRole = Role::updateOrCreate(
            ['name' => 'Administrator'],
            [
                'description' => 'Full access to every part of the system.',
                'is_full_access' => true,
            ]
        );

        $adminRole->permissions()->sync(
            Permission::query()->pluck('id')
        );
    }
}
