import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const modules = [
  { title: 'Products', desc: 'ID-based product catalog — name, price, and live stock in one place.', path: '/products' },
  { title: 'Customers', desc: 'Customer directory with contact details and running balance/ledger.', path: '/customers' },
  { title: 'Purchasing', desc: 'Record stock purchased from suppliers — stock updates automatically.', path: '/purchases' },
  { title: 'Invoices', desc: 'Multi-item sales invoices with tax and discount, stock deducts automatically.', path: '/invoices' },
  { title: 'Stock Management', desc: 'Item-wise stock levels, closing stock value, and low-stock alerts.', path: '/stock' },
  { title: 'Accounts', desc: 'Income Statement, Balance Sheet, and Trial Balance from live data.', path: '/accounts' },
  { title: 'Reports', desc: 'Sales by customer and by product — a full picture of shop performance.', path: '/reports' },
  { title: 'Settings', desc: 'Shop details and app-wide theme, from one place.', path: '/settings' },
]

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px' }}>
      {/* Hero */}
      <div className="stat-gradient" style={{ padding: '3rem 2.5rem', marginBottom: '2rem', textAlign: 'center' }}>
        <p style={{
          fontSize: '12.5px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.85)', margin: 0,
        }}>
          Shop Management System
        </p>
        <h1 style={{ fontSize: '36px', fontWeight: 700, color: '#fff', margin: '10px 0 12px 0', fontFamily: 'var(--font-display)' }}>
          Everything your shop needs, in one system
        </h1>
        <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.9)', maxWidth: '620px', margin: '0 auto 1.5rem auto', lineHeight: 1.6 }}>
          A single, connected system for products, customers, purchasing, invoicing, stock, and accounts —
          built so every sale, purchase, and stock movement updates the rest of the business automatically.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{ padding: '10px 20px', borderRadius: 'var(--radius-md)', border: 'none', fontWeight: 600, fontSize: '14px', cursor: 'pointer', backgroundColor: '#fff', color: 'var(--primary-color)' }}
          >
            Go to Dashboard
          </button>
          <button
            onClick={() => navigate('/settings')}
            style={{ padding: '10px 20px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.5)', fontWeight: 600, fontSize: '14px', cursor: 'pointer', backgroundColor: 'transparent', color: '#fff' }}
          >
            Customize Theme
          </button>
        </div>
        {user?.email && (
          <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.75)', marginTop: '1.25rem' }}>
            Signed in as {user.email}
          </p>
        )}
      </div>

      {/* Modules grid */}
      <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginBottom: '1rem' }}>What's inside</h2>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '2rem',
      }}>
        {modules.map((m) => (
          <button
            key={m.title}
            onClick={() => navigate(m.path)}
            className="card"
            style={{ padding: '1.25rem', textAlign: 'left', cursor: 'pointer' }}
          >
            <h3 style={{ fontSize: '15px', color: 'var(--text-main)', margin: '0 0 6px 0' }}>{m.title}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>{m.desc}</p>
          </button>
        ))}
      </div>

      {/* How it connects */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <h2 style={{ fontSize: '16px', color: 'var(--text-main)', marginTop: 0, marginBottom: '1rem' }}>
          How the modules connect
        </h2>
        <ol style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 2 }}>
          <li><strong style={{ color: 'var(--text-main)' }}>Purchasing</strong> increases product stock and logs a stock-in transaction.</li>
          <li><strong style={{ color: 'var(--text-main)' }}>Invoices</strong> reduce product stock and update the customer's balance.</li>
          <li><strong style={{ color: 'var(--text-main)' }}>Stock</strong> always reflects the net effect of purchases and sales.</li>
          <li><strong style={{ color: 'var(--text-main)' }}>Accounts</strong> summarizes all of the above into Income Statement, Balance Sheet, and Trial Balance.</li>
          <li><strong style={{ color: 'var(--text-main)' }}>Reports</strong> gives a customer-wise and product-wise view for day-to-day decisions.</li>
        </ol>
      </div>
    </div>
  )
}
