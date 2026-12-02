import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/dashboard/Dashboard'
import Factories from './pages/factories/Factories'
import Colors from './pages/colors/Colors'
import Designs from './pages/designs/Designs'
import DesignItems from './pages/design-items/DesignItems'
import Stock from './pages/stock/Stock'
import Sales from './pages/sales/Sales'
import Customers from './pages/customers/Customers'
import Payments from './pages/payments/Payments'
import AddPayment from './pages/payments/AddPayment'
import Expenses from './pages/expenses/Expenses'
import AddExpense from './pages/expenses/AddExpense'
import Reports from './pages/reports/Reports'
import StockReportDetail from './pages/reports/StockReportDetail'

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<MainLayout />}
        >

          <Route
            index
            element={<Dashboard />}
          />

          <Route
            path="factories"
            element={<Factories />}
          />

          <Route
            path="designs"
            element={<Designs />}
          />

          <Route
            path="design-items"
            element={<DesignItems />}
          />

          <Route
            path="colors"
            element={<Colors />}
          />

          <Route
            path="stock"
            element={<Stock />}
          />

          <Route
            path="sales"
            element={<Sales />}
          />

          <Route
            path="customers"
            element={<Customers />}
          />

          <Route
            path="payments"
            element={<Payments />}
          />

          <Route
            path="payments/create"
            element={<AddPayment />}
          />

          <Route
            path="payments/:id/edit"
            element={<AddPayment />}
          />

          <Route
            path="expenses"
            element={<Expenses />}
          />

          <Route
            path="expenses/create"
            element={<AddExpense />}
          />

          <Route
            path="reports"
            element={<Reports />}
          />

          <Route
            path="reports/stock/:id"
            element={<StockReportDetail />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  )
}

export default App