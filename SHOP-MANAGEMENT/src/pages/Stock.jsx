import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Stock() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [newStock, setNewStock] = useState('')

  const fetchProducts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('shop_products')
      .select('id, name, stock_quantity, price')
      .order('name')

    if (error) console.error(error)
    else setProducts(data || [])
    setLoading(false)
  }

  useEffect(() => {
    /* eslint-disable-next-line */
    fetchProducts()
  }, [])

  const handleUpdateStock = async (id) => {
    const { error } = await supabase
      .from('shop_products')
      .update({ stock_quantity: parseInt(newStock) })
      .eq('id', id)

    if (error) {
      alert('Error updating stock: ' + error.message)
    } else {
      fetchProducts()
      setEditingId(null)
      setNewStock('')
    }
  }

  const totalStockValue = products.reduce((sum, p) => sum + Number(p.price) * Number(p.stock_quantity), 0)
  const totalUnits = products.reduce((sum, p) => sum + Number(p.stock_quantity), 0)
  const lowStockCount = products.filter((p) => p.stock_quantity < 10).length

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '28px', color: 'var(--text-main)', marginBottom: '1.5rem' }}>📈 Stock Management</h1>

      {/* Summary cards */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <SummaryCard label="Closing Stock Value" value={`Rs. ${totalStockValue.toLocaleString()}`} color="var(--success)" />
        <SummaryCard label="Total Units in Stock" value={totalUnits} color="var(--text-main)" />
        <SummaryCard label="Low Stock Alerts" value={lowStockCount} color={lowStockCount ? 'var(--danger)' : 'var(--text-main)'} />
      </div>

      <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
        Stock updates automatically from Purchasing (stock in) and Invoices (stock out).
        Use "Adjust" below only for corrections — e.g. damaged goods or a stock count mismatch.
      </p>

      {loading ? (
        <p>Loading stock data...</p>
      ) : (
        <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: 'var(--bg-main)' }}>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Product Name</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Price</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Current Stock</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Stock Value</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No products found. Add products first in the Products menu.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const isLowStock = product.stock_quantity < 10
                  return (
                    <tr key={product.id} style={{ borderBottom: '1px solid var(--bg-main)' }}>
                      <td style={{ padding: '12px', fontWeight: '500' }}>{product.name}</td>
                      <td style={{ padding: '12px' }}>Rs. {Number(product.price).toFixed(2)}</td>
                      <td style={{ padding: '12px' }}>
                        {editingId === product.id ? (
                          <input
                            type="number"
                            value={newStock}
                            onChange={(e) => setNewStock(e.target.value)}
                            style={{ width: '80px', padding: '4px', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                          />
                        ) : (
                          <span style={{ fontWeight: '600', color: isLowStock ? 'var(--danger)' : 'var(--success)' }}>
                            {product.stock_quantity}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px' }}>
                        Rs. {(Number(product.price) * Number(product.stock_quantity)).toLocaleString()}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 8px',
                          backgroundColor: isLowStock ? 'var(--danger-bg)' : 'var(--success-bg)',
                          color: isLowStock ? 'var(--danger)' : 'var(--success)',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          {isLowStock ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {editingId === product.id ? (
                          <>
                            <button onClick={() => handleUpdateStock(product.id)} style={{ padding: '4px 8px', backgroundColor: 'var(--success)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '4px' }}>Save</button>
                            <button onClick={() => setEditingId(null)} style={{ padding: '4px 8px', backgroundColor: 'var(--text-secondary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                          </>
                        ) : (
                          <button onClick={() => { setEditingId(product.id); setNewStock(product.stock_quantity) }} style={{ padding: '6px 12px', backgroundColor: 'var(--warning)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                            Adjust
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ label, value, color }) {
  return (
    <div style={{
      backgroundColor: 'var(--bg-card)', borderRadius: '10px', padding: '1rem 1.25rem',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', flex: '1 1 180px'
    }}>
      <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: '20px', fontWeight: 'bold', color, marginTop: '6px' }}>{value}</div>
    </div>
  )
}
