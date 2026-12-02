<?php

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
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\StockEntryController;
use App\Http\Controllers\Api\StockReportController;
use Illuminate\Support\Facades\Route;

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
