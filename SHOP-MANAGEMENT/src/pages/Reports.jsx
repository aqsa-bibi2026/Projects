import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Reports() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCustomers: 0,
    totalInvoices: 0,
    totalRevenue: 0
  })
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    setLoading(true)
    try {
      // Fetch counts from Supabase
      const { count: productsCount } = await supabase
        .from('shop_products').select('*', { count: 'exact', head: true })
      
      const { count: customersCount } = await supabase
        .from('shop_customers').select('*', { count: 'exact', head: true })
      
      const { count: invoicesCount } = await supabase
        .from('shop_invoices').select('*', { count: 'exact', head: true })

      const { data: invoicesData } = await supabase
        .from('shop_invoices').select('total_amount')

      let revenue = 0
      if (invoicesData) {
        revenue = invoicesData.reduce((sum, inv) => sum + (inv.total_amount || 0), 0)
      }

      setStats({
        totalProducts: productsCount || 0,
        totalCustomers: customersCount || 0,
        totalInvoices: invoicesCount || 0,
        totalRevenue: revenue
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    /* eslint-disable-next-line */
    fetchStats()
  }, [])

  const reportCards = [
    { title: 'Total Products', value: stats.totalProducts, icon: '📦', color: 'var(--primary-color)' },
    { title: 'Total Customers', value: stats.totalCustomers, icon: '👥', color: 'var(--success)' },
    { title: 'Total Invoices', value: stats.totalInvoices, icon: '🧾', color: 'var(--warning)' },
    { title: 'Total Revenue', value: `Rs. ${stats.totalRevenue.toFixed(2)}`, icon: '💰', color: '#8b5cf6' }
  ]

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '28px', color: 'var(--text-main)' }}>📊 Reports & Analytics</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Overview of your shop's performance</p>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading reports...</p>
      ) : (
        <>
          {/* Stats Cards */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {reportCards.map((card, index) => (
              <div key={index} style={{
                backgroundColor: 'var(--bg-card)',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div style={{
                  fontSize: '32px',
                  backgroundColor: `${card.color}20`,
                  padding: '12px',
                  borderRadius: '8px'
                }}>
                  {card.icon}
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>{card.title}</p>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text-main)', margin: '4px 0 0 0' }}>
                    {card.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Reports Section */}
          <div style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '2rem'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-main)' }}>Available Reports</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <button style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: '500'
              }}>
                📈 Sales Report
              </button>
              <button style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: '500'
              }}>
                📦 Stock Report
              </button>
              <button style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: '500'
              }}>
                💰 Balance Sheet
              </button>
              <button style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '16px',
                fontWeight: '500'
              }}>
                👥 Customer Ledger
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}