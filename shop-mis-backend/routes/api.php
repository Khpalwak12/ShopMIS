<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ColorController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DesignController;
use App\Http\Controllers\Api\DesignItemController;
use App\Http\Controllers\Api\ExpenseCategoryController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\FactoryController;
use App\Http\Controllers\Api\FactoryPaymentController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\StockEntryController;
use App\Http\Controllers\Api\StockReportController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentication Routes
|--------------------------------------------------------------------------
*/

Route::post(
    'auth/login',
    [AuthController::class, 'login']
)->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {

    Route::get(
        'auth/me',
        [AuthController::class, 'me']
    );

    Route::post(
        'auth/logout',
        [AuthController::class, 'logout']
    );

    Route::put(
        'auth/profile',
        [AuthController::class, 'updateProfile']
    );

    /*
    |--------------------------------------------------------------------------
    | Protected Routes
    |--------------------------------------------------------------------------
    */

    Route::middleware('permission')->group(function () {

        /*
        |--------------------------------------------------------------------------
        | Factory Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'factories',
            FactoryController::class
        );

        Route::get(
            'factories/{factory}/ledger',
            [FactoryController::class, 'ledger']
        );

        /*
        |--------------------------------------------------------------------------
        | Factory Payment Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'factory-payments',
            FactoryPaymentController::class
        );

        /*
        |--------------------------------------------------------------------------
        | Color Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'colors',
            ColorController::class
        );

        /*
        |--------------------------------------------------------------------------
        | Design Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'designs',
            DesignController::class
        );

        /*
        |--------------------------------------------------------------------------
        | Design Item Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'design-items',
            DesignItemController::class
        );

        /*
        |--------------------------------------------------------------------------
        | Customer Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'customers',
            CustomerController::class
        );

        /*
        |--------------------------------------------------------------------------
        | Stock Entry Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'stock-entries',
            StockEntryController::class
        );

        /*
        |--------------------------------------------------------------------------
        | Sales Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'sales',
            SaleController::class
        )->only([
            'index',
            'store',
            'show',
            'update',
            'destroy',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Payment Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'payments',
            PaymentController::class
        )->only([
            'index',
            'store',
            'show',
            'update',
            'destroy',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Expense Category Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'expense-categories',
            ExpenseCategoryController::class
        );

        /*
        |--------------------------------------------------------------------------
        | Expense Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'expenses',
            ExpenseController::class
        );

        /*
        |--------------------------------------------------------------------------
        | User & Role Routes
        |--------------------------------------------------------------------------
        */

        Route::apiResource(
            'users',
            UserController::class
        )->only([
            'index',
            'store',
            'update',
            'destroy',
        ]);

        Route::apiResource(
            'roles',
            RoleController::class
        )->only([
            'index',
            'store',
            'update',
            'destroy',
        ]);

        Route::get(
            'permissions',
            [PermissionController::class, 'index']
        );

        /*
        |--------------------------------------------------------------------------
        | Dashboard Route
        |--------------------------------------------------------------------------
        */

        Route::get(
            'dashboard',
            [DashboardController::class, 'index']
        );

        /*
        |--------------------------------------------------------------------------
        | Stock Report Routes
        |--------------------------------------------------------------------------
        */

        Route::get(
            'reports/stock',
            [StockReportController::class, 'index']
        );

        Route::get(
            'reports/stock/pdf',
            [StockReportController::class, 'exportPdf']
        );

        Route::get(
            'reports/stock/design/{design}',
            [StockReportController::class, 'design']
        );

        /*
        |--------------------------------------------------------------------------
        | Business Report Routes
        |--------------------------------------------------------------------------
        */

        Route::get(
            'reports/factories',
            [ReportController::class, 'factories']
        );

        Route::get(
            'reports/factories/pdf',
            [ReportController::class, 'factoriesPdf']
        );

        Route::get(
            'reports/sales',
            [ReportController::class, 'sales']
        );

        Route::get(
            'reports/sales/pdf',
            [ReportController::class, 'salesPdf']
        );

        Route::get(
            'reports/customers',
            [ReportController::class, 'customers']
        );

        Route::get(
            'reports/customers/pdf',
            [ReportController::class, 'customersPdf']
        );

        Route::get(
            'reports/expenses',
            [ReportController::class, 'expenses']
        );

        Route::get(
            'reports/expenses/pdf',
            [ReportController::class, 'expensesPdf']
        );
    });
});
