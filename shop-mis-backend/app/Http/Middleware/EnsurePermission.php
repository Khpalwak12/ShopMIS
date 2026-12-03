<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePermission
{
    /**
     * Map the first URI segment of an API request to a permission module.
     *
     * @var array<string, string>
     */
    private const MODULE_MAP = [
        'factories' => 'factories',
        'designs' => 'designs',
        'design-items' => 'design-items',
        'colors' => 'colors',
        'stock-entries' => 'stock',
        'sales' => 'sales',
        'customers' => 'customers',
        'payments' => 'payments',
        'factory-payments' => 'factory-payments',
        'expenses' => 'expenses',
        'expense-categories' => 'expenses',
        'dashboard' => 'dashboard',
        'reports' => 'reports',
        'users' => 'users',
        'roles' => 'roles',
        'permissions' => 'roles',
    ];

    /**
     * @var array<string, string>
     */
    private const ACTION_MAP = [
        'GET' => 'view',
        'HEAD' => 'view',
        'POST' => 'create',
        'PUT' => 'update',
        'PATCH' => 'update',
        'DELETE' => 'delete',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(401, 'Unauthenticated.');
        }

        if (! $user->is_active) {
            abort(401, 'This account has been disabled.');
        }

        $module = $this->moduleFor($request);
        $action = self::ACTION_MAP[$request->method()] ?? null;

        if (! $module || ! $action) {
            return $next($request);
        }

        if ($user->hasPermission("{$module}.{$action}")) {
            return $next($request);
        }

        abort(
            403,
            "You do not have permission to {$action} {$module}."
        );
    }

    private function moduleFor(Request $request): ?string
    {
        $segments = $request->segments();

        $index = ($segments[0] ?? null) === 'api' ? 1 : 0;

        $segment = $segments[$index] ?? null;

        return self::MODULE_MAP[$segment] ?? null;
    }
}
