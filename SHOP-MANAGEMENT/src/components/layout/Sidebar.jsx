import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  const menuItems = [
    { id: 'home', label: 'Home', icon: '🏠', path: '/home' },
    { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
    { id: 'products', label: 'Products', icon: '📦', path: '/products' },
    { id: 'customers', label: 'Customers', icon: '👥', path: '/customers' },
    { id: 'purchases', label: 'Purchasing', icon: '🛍️', path: '/purchases' },
    { id: 'invoices', label: 'Invoices', icon: '🧾', path: '/invoices' },
    { id: 'stock', label: 'Stock Management', icon: '📈', path: '/stock' },
    { id: 'accounts', label: 'Accounts', icon: '💰', path: '/accounts' },
    { id: 'reports', label: 'Reports', icon: '📋', path: '/reports' },
    { id: 'settings', label: 'Settings', icon: '⚙️', path: '/settings' },
  ]

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await logout()
      navigate('/login')
    }
  }

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <div
      style={{
        width: collapsed ? '80px' : '260px',
        flexShrink: 0,
        backgroundColor: 'var(--bg-sidebar)',
        color: 'white',
        transition: 'width 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Logo Section */}
      <div
        style={{
          padding: '1.5rem',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: '80px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              backgroundColor: 'var(--primary-color)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              fontWeight: 'bold',
              flexShrink: 0
            }}
          >
            🛒
          </div>
          {!collapsed && (
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: 'white' }}>
                Shop Manager
              </h2>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: 0 }}>
                Management System
              </p>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
            fontSize: '18px',
            padding: '4px',
            display: 'flex',
            alignItems: 'center'
          }}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav style={{ flex: 1, padding: '1rem 0', overflowY: 'auto' }}>
        {menuItems.map((item) => {
          const active = isActive(item.path)
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              style={{
                width: '100%',
                padding: collapsed ? '14px 0' : '12px 24px',
                backgroundColor: active ? 'var(--primary-color)' : 'transparent',
                color: active ? 'white' : '#cbd5e1',
                border: 'none',
                borderLeft: active ? '4px solid rgba(255,255,255,0.4)' : '4px solid transparent',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: active ? '600' : '500',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                transition: 'all 0.2s ease',
                justifyContent: collapsed ? 'center' : 'flex-start',
                marginBottom: '4px'
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = '#1e293b'
                  e.currentTarget.style.color = 'white'
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#cbd5e1'
                }
              }}
              title={item.label}
            >
              <span style={{ fontSize: '20px', flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      {/* User Info Section */}
      <div
        style={{
          padding: '1rem',
          borderTop: '1px solid #1e293b',
          backgroundColor: 'rgba(0,0,0,0.25)'
        }}
      >
        {!collapsed && user && (
          <div style={{ marginBottom: '12px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '8px'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  flexShrink: 0
                }}
              >
                {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: '13px',
                    fontWeight: '600',
                    color: 'white',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {user.email || 'User'}
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: '11px',
                    color: '#94a3b8'
                  }}
                >
                  Online
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: collapsed ? '12px 0' : '10px 16px',
            backgroundColor: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'center',
            gap: '8px',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#b91c1c'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#dc2626'
          }}
          title="Logout"
        >
          <span style={{ fontSize: '18px' }}>🚪</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Version Footer */}
      {!collapsed && (
        <div
          style={{
            padding: '12px',
            textAlign: 'center',
            fontSize: '11px',
            color: '#475569',
            borderTop: '1px solid #1e293b'
          }}
        >
          Version 1.0.0
        </div>
      )}
    </div>
  )
}
