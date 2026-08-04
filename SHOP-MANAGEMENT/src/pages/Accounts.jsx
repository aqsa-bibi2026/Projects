import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Accounts() {
  const [tab, setTab] = useState('income')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({
    totalSales: 0,
    totalTax: 0,
    totalDiscount: 0,
    totalPurchases: 0,
    stockValue: 0,
    receivables: 0,
    cashCollected: 0,
  })

  const fetchAccountsData = async () => {
    setLoading(true)

    const [invoicesRes, purchasesRes, productsRes, customersRes] = await Promise.all([
      supabase.from('shop_invoices').select('total_amount, tax, discount, status'),
      supabase.from('shop_purchases').select('total'),
      supabase.from('shop_products').select('price, stock_quantity'),
      supabase.from('shop_customers').select('balance'),
    ])

    const invoices = invoicesRes.data || []
    const purchases = purchasesRes.data || []
    const products = productsRes.data || []
    const customers = customersRes.data || []

    const totalSales = invoices.reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
    const totalPurchases = purchases.reduce((sum, p) => sum + Number(p.total || 0), 0)
    const stockValue = products.reduce((sum, p) => sum + Number(p.price || 0) * Number(p.stock_quantity || 0), 0)
    const receivables = customers.reduce((sum, c) => sum + Math.max(Number(c.balance || 0), 0), 0)
    const cashCollected = invoices
      .filter((i) => i.status === 'paid')
      .reduce((sum, i) => sum + Number(i.total_amount || 0), 0)

    setData({ totalSales, totalPurchases, stockValue, receivables, cashCollected })
    setLoading(false)
  }

  useEffect(() => {
    /* eslint-disable-next-line */
    fetchAccountsData()
  }, [])

  const grossProfit = data.totalSales - data.totalPurchases
  const totalAssets = data.stockValue + data.receivables + data.cashCollected

  const tabs = [
    { id: 'income', label: 'Income Statement' },
    { id: 'balance', label: 'Balance Sheet' },
    { id: 'trial', label: 'Trial Balance' },
  ]

  return (
    <div style={{ padding: '2rem', backgroundColor: 'var(--bg-main)', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '28px', color: 'var(--text-main)', marginBottom: '1.5rem' }}>💰 Accounts</h1>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem' }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '8px 18px',
              borderRadius: '20px',
              border: '1px solid var(--border-color)',
              backgroundColor: tab === t.id ? 'var(--text-main)' : 'white',
              color: tab === t.id ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading accounts data…</p>
      ) : (
        <div style={{
          backgroundColor: 'var(--bg-card)', borderRadius: '12px', padding: '2rem',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)'
        }}>
          {tab === 'income' && (
            <>
              <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginTop: 0 }}>Income Statement</h2>
              <Row label="Total Sales Revenue" value={data.totalSales} />
              <Row label="Cost of Goods Sold (Purchases)" value={data.totalPurchases} />
              <Row label="Gross Profit" value={grossProfit} bold highlight={grossProfit >= 0} />
            </>
          )}

          {tab === 'balance' && (
            <>
              <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginTop: 0 }}>Balance Sheet</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '-8px', marginBottom: '16px' }}>Assets</p>
              <Row label="Stock Value" value={data.stockValue} />
              <Row label="Accounts Receivable (customer dues)" value={data.receivables} />
              <Row label="Cash Collected (paid invoices)" value={data.cashCollected} />
              <Row label="Total Assets" value={totalAssets} bold />
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px', marginBottom: '16px' }}>Liabilities &amp; Equity</p>
              <Row label="Liabilities" value={0} />
              <Row label="Owner's Equity" value={totalAssets} bold />
            </>
          )}

          {tab === 'trial' && (
            <>
              <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginTop: 0 }}>Trial Balance</h2>
              <Row label="Debit — Sales + Receivables" value={data.totalSales} />
              <Row label="Credit — Purchases + Cash Collected" value={data.totalPurchases + data.cashCollected} />
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '16px' }}>
                Note: this is a simplified trial balance derived from invoices, purchases, and payments.
                For full double-entry bookkeeping, a dedicated ledger table (debit/credit per transaction) is recommended — ask and we can add it.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function Row({ label, value, bold, highlight }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', padding: '12px 0',
      borderBottom: '1px solid var(--bg-main)',
    }}>
      <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: bold ? 700 : 400 }}>{label}</span>
      <span style={{
        fontSize: '14px', fontWeight: bold ? 700 : 600,
        color: highlight === false ? 'var(--danger)' : (bold ? 'var(--text-main)' : 'var(--text-main)'),
      }}>
        Rs. {value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
      </span>
    </div>
  )
}
