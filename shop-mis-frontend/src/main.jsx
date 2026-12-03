import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { NoticeProvider } from './components/common/NoticeDialog'
import { AuthProvider } from './context/AuthProvider'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <NoticeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </NoticeProvider>
  </StrictMode>,
)
