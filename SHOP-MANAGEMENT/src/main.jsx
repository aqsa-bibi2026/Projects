import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import App from './App'
import './styles/index.css'

// Re-apply the saved theme on every load, so a page refresh doesn't
// reset the color/sidebar/dark-mode picked in Settings back to default.
const savedColor = localStorage.getItem('primaryColor')
if (savedColor) document.documentElement.style.setProperty('--primary-color', savedColor)

const savedSidebar = localStorage.getItem('sidebarColor')
if (savedSidebar) document.documentElement.style.setProperty('--bg-sidebar', savedSidebar)

const savedDarkMode = localStorage.getItem('darkMode') === 'true'
document.documentElement.setAttribute('data-theme', savedDarkMode ? 'dark' : 'light')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
