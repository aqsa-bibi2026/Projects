import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from 'recharts'
import ThemeSwitcher from '../components/ui/ThemeSwitcher'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalRevenue: 0,
    totalProductsSold: 0,
    lowStockItems: 0,
  })
  const [recentInvoices, setRecentInvoices] = useState([])
  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showThemePanel, setShowThemePanel] = useState(false)

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const { count: customersCount } = await supabase
        .from('shop_customers').select('*', { count: 'exact', head: true })

      const { data: allInvoices } = await supabase
        .from('shop_invoices')
        .select('id, total_amount, status, created_at, shop_customers(name)')
        .order('created_at', { ascending: false })

      const { data: invoiceItems } = await supabase
        .from('shop_invoice_items')
        .select('quantity')

      const { data: productsData } = await supabase
        .from('shop_products')
        .select('name, stock_quantity, price')
        .lt('stock_quantity', 10)

      const revenue = (allInvoices || []).reduce((sum, inv) => sum + (inv.total_amount || 0), 0)
      const productsSold = (invoiceItems || []).reduce((sum, it) => sum + (it.quantity || 0), 0)

      setStats({
        totalCustomers: customersCount || 0,
        totalRevenue: revenue,
        totalProductsSold: productsSold,
        lowStockItems: productsData?.length || 0,
      })

      setRecentInvoices((allInvoices || []).slice(0, 6))

      // Build a 14-day revenue trend from actual invoice dates
      const days = []
      for (let i = 13; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        days.push({ key: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short' }), total: 0 })
      }
      const dayMap = Object.fromEntries(days.map((d) => [d.key, d]))
      ;(allInvoices || []).forEach((inv) => {
        const key = inv.created_at?.slice(0, 10)
        if (dayMap[key]) dayMap[key].total += Number(inv.total_amount || 0)
      })
      setChartData(days)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    /* eslint-disable-next-line */
    fetchDashboardData()
  }, [])

  const statCards = [
    { title: 'Customers', value: stats.totalCustomers.toLocaleString(), path: '/customers' },
    { title: 'Revenue', value: `Rs. ${stats.totalRevenue.toLocaleString()}`, path: '/reports' },
    { title: 'Products Sold', value: stats.totalProductsSold.toLocaleString(), path: '/products' },
  ]

  return (
    <div style={{ padding: '2rem', backgroundColor: 'var(--bg-main)', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
            Business Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '4px 0 0 0' }}>
            Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''} —{' '}
            {new Date().toLocaleDateString('en-PK', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button className="btn-secondary" onClick={() => setShowThemePanel((s) => !s)}>
          {showThemePanel ? 'Close Theme' : 'Change Theme'}
        </button>
      </div>

      {showThemePanel && (
        <div style={{ marginBottom: '1.75rem' }}>
          <ThemeSwitcher compact />
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard…</p>
      ) : (
        <>
          {/* Gradient Stat Cards */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem', marginBottom: '1.75rem',
          }}>
            {statCards.map((stat, i) => (
              <button
                key={i}
                onClick={() => navigate(stat.path)}
                className="stat-gradient"
                style={{ textAlign: 'left', cursor: 'pointer' }}
              >
                <p className="label">{stat.title}</p>
                <p className="value">{stat.value}</p>
              </button>
            ))}
          </div>

          {/* Overview: chart + low stock */}
          <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginBottom: '1rem' }}>Overview</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1rem', marginBottom: '1.75rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Revenue Trend</p>
              <p style={{ margin: '4px 0 1rem 0', fontSize: '22px', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
                Rs. {stats.totalRevenue.toLocaleString()} <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>last 14 days shown below</span>
              </p>
              <div style={{ height: '140px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} interval={2} />
                    <Tooltip
                      formatter={(v) => [`Rs. ${Number(v).toLocaleString()}`, 'Revenue']}
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="total" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Stock Health</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                <div style={{
                  width: '80px', height: '80px', borderRadius: '50%',
                  border: `6px solid ${stats.lowStockItems > 0 ? 'var(--danger)' : 'var(--success)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '18px', color: 'var(--text-main)', flexShrink: 0,
                }}>
                  {stats.lowStockItems}
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-main)', fontSize: '14px' }}>
                    {stats.lowStockItems > 0 ? 'Items need restocking' : 'All stock levels healthy'}
                  </p>
                  <button className="btn-secondary" onClick={() => navigate('/stock')} style={{ marginTop: '10px', padding: '6px 14px', fontSize: '12.5px' }}>
                    View Stock
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Orders (invoices) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '18px', color: 'var(--text-main)', margin: 0 }}>Recent Orders</h2>
            <button className="btn-secondary" onClick={() => navigate('/invoices')} style={{ padding: '6px 14px', fontSize: '12.5px' }}>
              See All
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.length === 0 ? (
                  <tr><td colSpan="5" className="text-center p-4">No orders yet</td></tr>
                ) : (
                  recentInvoices.map((inv) => (
                    <tr key={inv.id}>
                      <td>#{inv.id.slice(0, 8)}</td>
                      <td>{inv.shop_customers?.name || 'Walk-in Customer'}</td>
                      <td>{new Date(inv.created_at).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>Rs. {inv.total_amount.toLocaleString()}</td>
                      <td>
                        <span className={`badge ${inv.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
