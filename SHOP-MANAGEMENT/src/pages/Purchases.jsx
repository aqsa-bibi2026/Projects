import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Purchases() {
  const [purchases, setPurchases] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    supplierName: '',
    productId: '',
    quantity: '',
    unitCost: '',
  })

  const fetchPurchases = async () => {
    const { data, error } = await supabase
      .from('shop_purchases')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) alert('Error: ' + error.message)
    else setPurchases(data || [])
  }

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('shop_products')
      .select('id, name, stock_quantity, price')
      .order('name')

    if (!error) setProducts(data || [])
  }

  useEffect(() => {
    /* eslint-disable */
    fetchPurchases()
    fetchProducts()
    /* eslint-enable */
  }, [])

  const selectedProduct = products.find((p) => p.id === formData.productId)

  const handleProductChange = (productId) => {
    const product = products.find((p) => p.id === productId)
    setFormData({
      ...formData,
      productId,
      unitCost: product ? product.price : '',
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.productId || !formData.quantity) {
      return alert('Please select a product and enter quantity.')
    }

    setLoading(true)
    const quantity = parseInt(formData.quantity)
    const unitCost = parseFloat(formData.unitCost) || 0
    const total = quantity * unitCost

    try {
      // 1. Record the purchase
      const { error: purchaseError } = await supabase.from('shop_purchases').insert([
        {
          supplier_name: formData.supplierName || 'Unknown Supplier',
          product_id: formData.productId,
          product_name: selectedProduct?.name || '',
          quantity,
          unit_cost: unitCost,
          total,
        },
      ])
      if (purchaseError) throw purchaseError

      // 2. Increase product stock
      const newStock = (selectedProduct?.stock_quantity || 0) + quantity
      const { error: stockError } = await supabase
        .from('shop_products')
        .update({ stock_quantity: newStock })
        .eq('id', formData.productId)
      if (stockError) throw stockError

      // 3. Log stock transaction (so Stock history stays accurate)
      await supabase.from('shop_stock_transactions').insert([
        {
          product_id: formData.productId,
          transaction_type: 'in',
          quantity,
          notes: `Purchase from ${formData.supplierName || 'supplier'}`,
        },
      ])

      alert('Purchase recorded and stock updated!')
      setFormData({ supplierName: '', productId: '', quantity: '', unitCost: '' })
      fetchPurchases()
      fetchProducts()
    } catch (error) {
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const totalPurchaseValue = purchases.reduce((sum, p) => sum + Number(p.total || 0), 0)

  return (
    <div style={{ padding: '2rem', backgroundColor: 'var(--bg-main)', minHeight: '100vh' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-main)', margin: 0 }}>
          📦 Purchasing Management
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
          Record stock purchased from suppliers — stock updates automatically
        </p>
      </div>

      {/* Summary card */}
      <div style={{
        backgroundColor: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)',
        marginBottom: '2rem', display: 'inline-block', minWidth: '220px'
      }}>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>
          Total Purchases (All Time)
        </div>
        <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text-main)', marginTop: '6px' }}>
          Rs. {totalPurchaseValue.toLocaleString()}
        </div>
      </div>

      {/* Purchase form */}
      <div style={{
        backgroundColor: 'var(--bg-card)', borderRadius: '12px', padding: '1.5rem',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)', marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '18px', color: 'var(--text-main)', marginTop: 0, marginBottom: '1rem' }}>Record New Purchase</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>Supplier Name</label>
              <input
                type="text"
                value={formData.supplierName}
                onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
                placeholder="e.g. Ahmed Traders"
                style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>Product *</label>
              <select
                value={formData.productId}
                onChange={(e) => handleProductChange(e.target.value)}
                required
                style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }}
              >
                <option value="">Select product…</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} (stock: {p.stock_quantity})</option>
                ))}
              </select>
            </div>
            <div style={{ flex: '1 1 140px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>Quantity *</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
                style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>
            <div style={{ flex: '1 1 140px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>Unit Cost (Rs.)</label>
              <input
                type="number"
                step="0.01"
                value={formData.unitCost}
                onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
                style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 24px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none',
              borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 600
            }}
          >
            {loading ? 'Saving…' : '+ Record Purchase'}
          </button>
        </form>
      </div>

      {/* Purchase history */}
      <div style={{
        backgroundColor: 'var(--bg-card)', borderRadius: '12px', overflow: 'hidden',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', border: '1px solid var(--border-color)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '2px solid var(--border-color)' }}>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Date</th>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Supplier</th>
              <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Product</th>
              <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Qty</th>
              <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Unit Cost</th>
              <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {purchases.length === 0 ? (
              <tr><td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No purchases recorded yet.</td></tr>
            ) : (
              purchases.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--bg-main)' }}>
                  <td style={{ padding: '14px 16px' }}>{new Date(p.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '14px 16px' }}>{p.supplier_name}</td>
                  <td style={{ padding: '14px 16px' }}>{p.product_name}</td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>{p.quantity}</td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>Rs. {Number(p.unit_cost).toLocaleString()}</td>
                  <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 600 }}>Rs. {Number(p.total).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
