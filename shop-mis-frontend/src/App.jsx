import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
} from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import Login from './pages/auth/Login'
import {
  ProtectedRoute,
  RequirePermission,
} from './components/ProtectedRoute'
import Dashboard from './pages/dashboard/Dashboard'
import Factories from './pages/factories/Factories'
import Colors from './pages/colors/Colors'
import Designs from './pages/designs/Designs'
import DesignItems from './pages/design-items/DesignItems'
import Stock from './pages/stock/Stock'
import Sales from './pages/sales/Sales'
import Customers from './pages/customers/Customers'
import Payments from './pages/payments/Payments'
import FactoryPayments from './pages/factory-payments/FactoryPayments'
import Expenses from './pages/expenses/Expenses'
import Reports from './pages/reports/Reports'
import StockReportDetail from './pages/reports/StockReportDetail'
import UsersRoles from './pages/users/UsersRoles'

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/login"
          element={<Login />}
        />

        <Route element={<ProtectedRoute />}>

          <Route
            path="/"
            element={<MainLayout />}
          >

            <Route
              index
              element={
                <RequirePermission permission="dashboard.view">
                  <Dashboard />
                </RequirePermission>
              }
            />

            <Route
              path="factories"
              element={
                <RequirePermission permission="factories.view">
                  <Factories />
                </RequirePermission>
              }
            />

            <Route
              path="designs"
              element={
                <RequirePermission permission="designs.view">
                  <Designs />
                </RequirePermission>
              }
            />

            <Route
              path="design-items"
              element={
                <RequirePermission permission="design-items.view">
                  <DesignItems />
                </RequirePermission>
              }
            />

            <Route
              path="colors"
              element={
                <RequirePermission permission="colors.view">
                  <Colors />
                </RequirePermission>
              }
            />

            <Route
              path="stock"
              element={
                <RequirePermission permission="stock.view">
                  <Stock />
                </RequirePermission>
              }
            />

            <Route
              path="sales"
              element={
                <RequirePermission permission="sales.view">
                  <Sales />
                </RequirePermission>
              }
            />

            <Route
              path="customers"
              element={
                <RequirePermission permission="customers.view">
                  <Customers />
                </RequirePermission>
              }
            />

            <Route
              path="payments"
              element={
                <RequirePermission permission="payments.view">
                  <Payments />
                </RequirePermission>
              }
            />

            <Route
              path="factory-payments"
              element={
                <RequirePermission permission="factory-payments.view">
                  <FactoryPayments />
                </RequirePermission>
              }
            />

            <Route
              path="expenses"
              element={
                <RequirePermission permission="expenses.view">
                  <Expenses />
                </RequirePermission>
              }
            />

            <Route
              path="reports"
              element={
                <RequirePermission permission="reports.view">
                  <Reports />
                </RequirePermission>
              }
            />

            <Route
              path="reports/stock/:id"
              element={
                <RequirePermission permission="reports.view">
                  <StockReportDetail />
                </RequirePermission>
              }
            />

            <Route
              path="users"
              element={
                <RequirePermission
                  permission={['users.view', 'roles.view']}
                >
                  <UsersRoles />
                </RequirePermission>
              }
            />

          </Route>

        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>
  )
}

export default App
