import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Invoices() {
  const [view, setView] = useState('list') // 'list' or 'create'
  const [invoices, setInvoices] = useState([])
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeCustomer, setActiveCustomer] = useState('')
  const [activeStatus, setActiveStatus] = useState('pending')
  const [discount, setDiscount] = useState(0)
  const [tax, setTax] = useState(13)
  const [previewMode, setPreviewMode] = useState('preview')

  const [items, setItems] = useState([
    { id: Date.now(), productId: '', quantity: 1, price: 0, total: 0, name: '' }
  ])

  const invoiceRef = useRef()

  const fetchInvoices = async () => {
    const { data, error } = await supabase
      .from('shop_invoices')
      .select('*, shop_customers(name)')
      .order('created_at', { ascending: false })
    if (!error) setInvoices(data || [])
  }

  const fetchMasterData = async () => {
    const { data: custData } = await supabase.from('shop_customers').select('id, name')
    const { data: prodData } = await supabase.from('shop_products').select('id, name, price, stock_quantity')
    setCustomers(custData || [])
    setProducts(prodData || [])
  }

  useEffect(() => {
    /* eslint-disable */
    if (view === 'list') fetchInvoices()
    else fetchMasterData()
    /* eslint-enable */
  }, [view])

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleItemChange = (id, field, value) => {
    const newItems = items.map(item => {
      if (item.id === id) {
        const newItem = { ...item, [field]: value }
        if (field === 'productId') {
          const product = products.find(p => p.id === value)
          if (product) {
            newItem.name = product.name
            newItem.price = product.price
            newItem.total = product.price * newItem.quantity
          }
        }
        if (field === 'quantity') {
          newItem.total = newItem.price * value
        }
        return newItem
      }
      return item
    })
    setItems(newItems)
  }

  const addItem = () => {
    setItems([...items, { id: Date.now(), productId: '', quantity: 1, price: 0, total: 0, name: '' }])
  }

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  const calculateSubtotal = () => items.reduce((sum, item) => sum + item.total, 0)
  const calculateTax = () => calculateSubtotal() * (tax / 100)
  const calculateDiscount = () => calculateSubtotal() * (discount / 100)
  const calculateGrandTotal = () => calculateSubtotal() + calculateTax() - calculateDiscount()

  const handleSaveInvoice = async () => {
    if (!activeCustomer) return alert('Please select a customer!')
    if (items.some(i => !i.productId)) return alert('Please select products for all rows!')

    setLoading(true)
    const grandTotal = calculateGrandTotal()

    try {
      const { data: invoiceData, error: invError } = await supabase
        .from('shop_invoices')
        .insert([{ 
          customer_id: activeCustomer, 
          total_amount: grandTotal,
          status: activeStatus,
          tax: tax,
          discount: discount
        }])
        .select()
        .single()

      if (invError) throw invError

      const invoiceItems = items.map(item => ({
        invoice_id: invoiceData.id,
        product_id: item.productId,
        quantity: item.quantity,
        price: item.price,
        total: item.total
      }))

      const { error: itemsError } = await supabase.from('shop_invoice_items').insert(invoiceItems)
      if (itemsError) throw itemsError

      for (const item of items) {
        const product = products.find(p => p.id === item.productId)
        const newStock = product.stock_quantity - item.quantity
        
        await supabase.from('shop_products').update({ stock_quantity: newStock }).eq('id', item.productId)
        await supabase.from('shop_stock_transactions').insert([{ 
          product_id: item.productId, 
          transaction_type: 'out', 
          quantity: item.quantity, 
          notes: `Invoice #${invoiceData.id.substring(0,8)}` 
        }])
      }

      alert('Invoice created successfully!')
      setView('list')
      fetchInvoices()
    } catch (error) {
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // ================= RENDER LIST VIEW =================
  if (view === 'list') {
    return (
      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>🧾 Invoices</h1>
          <button className="btn-primary" onClick={() => setView('create')} style={{ padding: '10px 20px' }}>
            ➕ Create New Invoice
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr><td colSpan="6" className="text-center p-4">No invoices found</td></tr>
              ) : (
                invoices.map(inv => (
                  <tr key={inv.id}>
                    <td>#{inv.id.substring(0, 8)}</td>
                    <td>{inv.shop_customers?.name || 'Walk-in'}</td>
                    <td>{new Date(inv.created_at).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 'bold' }}>Rs. {inv.total_amount.toLocaleString()}</td>
                    <td>
                      <span className={`badge badge-${inv.status === 'paid' ? 'success' : 'warning'}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn-icon" style={{ marginRight: '8px', backgroundColor: 'var(--primary-color)', color: 'white' }} title="Print">🖨️</button>
                      <button className="btn-icon" style={{ backgroundColor: 'var(--danger)', color: 'white' }} title="Delete" onClick={async () => {
                        if(window.confirm('Delete this invoice?')) {
                          await supabase.from('shop_invoices').delete().eq('id', inv.id)
                          fetchInvoices()
                        }
                      }}>🗑️</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ================= RENDER CREATE VIEW =================
  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>📝 Create New Invoice</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Create professional invoices with tax, discount, and real-time stock management</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={() => setView('list')} style={{ padding: '10px 20px' }}>← Back to List</button>
          <button className="btn-primary" onClick={handleSaveInvoice} disabled={loading} style={{ padding: '10px 20px' }}>
            {loading ? 'Saving...' : '🖨️ Save & Print'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Left Side - Invoice Form */}
        <div className="card">
          <div className="card-body">
            <div className="form-row" style={{ marginBottom: '2rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Select Customer *</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>🔍</span>
                  <select value={activeCustomer} onChange={(e) => setActiveCustomer(e.target.value)} style={{ width: '100%', padding: '12px 12px 12px 40px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }}>
                    <option value="">-- Choose Customer --</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Payment Status</label>
                <select value={activeStatus} onChange={(e) => setActiveStatus(e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }}>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>🔍</span>
                <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ width: '100%', padding: '12px 12px 12px 40px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }} />
              </div>
            </div>

            <table className="table-container" style={{ marginBottom: '1rem' }}>
              <thead>
                <tr>
                  <th style={{ width: '40%' }}>Product</th>
                  <th style={{ width: '15%' }}>Qty</th>
                  <th style={{ width: '15%' }}>Price</th>
                  <th style={{ width: '15%' }}>Total</th>
                  <th style={{ width: '15%' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <select value={item.productId} onChange={(e) => handleItemChange(item.id, 'productId', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                        <option value="">-- Select Product --</option>
                        {filteredProducts.map(p => (
                          <option key={p.id} value={p.id} disabled={p.stock_quantity <= 0}>
                            {p.name} {p.stock_quantity <= 0 ? '(Out of Stock)' : ''}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input type="number" min="1" value={item.quantity} onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 1)} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                    </td>
                    <td>
                      <input type="number" value={item.price} onChange={(e) => handleItemChange(item.id, 'price', parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                    </td>
                    <td style={{ fontWeight: 'bold', textAlign: 'right', paddingRight: '1rem' }}>Rs. {item.total.toLocaleString()}</td>
                    <td>
                      <button className="btn-danger" onClick={() => removeItem(item.id)} style={{ padding: '8px 12px' }}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button className="btn-secondary" onClick={addItem} style={{ width: '100%', padding: '12px', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              ➕ Add Another Product
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem', borderTop: '2px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <div>
                <div style={{ display: 'flex', marginBottom: '1rem' }}>
                  <div style={{ flex: 1, marginRight: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '12px' }}>Discount (%)</label>
                    <input type="number" value={discount} onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '12px' }}>Tax (%)</label>
                    <input type="number" value={tax} onChange={(e) => setTax(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '14px' }} />
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Subtotal</p>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-main)', margin: '0' }}>Rs. {calculateSubtotal().toLocaleString()}</h2>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px', marginTop: '1rem' }}>Tax ({tax}%)</p>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-main)', margin: '0' }}>Rs. {calculateTax().toLocaleString()}</h2>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px', marginTop: '1rem' }}>Discount ({discount}%)</p>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--danger)', margin: '0' }}>- Rs. {calculateDiscount().toLocaleString()}</h2>
                </div>
              </div>

              <div style={{ textAlign: 'right', borderLeft: '2px solid var(--border-color)', paddingLeft: '2rem', marginTop: '1rem' }}>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Grand Total</p>
                <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--primary-color)', margin: '0' }}>Rs. {calculateGrandTotal().toLocaleString()}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Invoice Preview */}
        <div className="card" style={{ position: 'sticky', top: '2rem' }}>
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Preview</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn-secondary" onClick={() => setPreviewMode('preview')} style={{ backgroundColor: previewMode === 'preview' ? 'var(--primary-color)' : 'transparent', color: previewMode === 'preview' ? 'white' : 'var(--text-secondary)', padding: '6px 12px', fontSize: '12px' }}>Preview</button>
              <button className="btn-secondary" onClick={() => setPreviewMode('print')} style={{ backgroundColor: previewMode === 'print' ? 'var(--primary-color)' : 'transparent', color: previewMode === 'print' ? 'white' : 'var(--text-secondary)', padding: '6px 12px', fontSize: '12px' }}>Print View</button>
            </div>
          </div>
          <div className="card-body" style={{ padding: '1.5rem' }}>
            {previewMode === 'preview' ? (
              <div ref={invoiceRef} style={{ backgroundColor: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <div>
                    <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0', color: 'var(--primary-color)' }}>SHOP NAME</h1>
                    <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>123 Main Street, City, Country</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <h3 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: 'var(--text-main)' }}>INVOICE</h3>
                    <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Date: {new Date().toLocaleDateString()}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0', color: 'var(--text-main)' }}>Bill To</h3>
                    <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>{customers.find(c => c.id === activeCustomer)?.name || 'Customer Name'}</p>
                  </div>
                </div>

                <table style={{ width: '100%', marginBottom: '2rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <th style={{ textAlign: 'left', padding: '1rem 0', fontWeight: '600', color: 'var(--text-secondary)' }}>Description</th>
                      <th style={{ textAlign: 'right', padding: '1rem 0', fontWeight: '600', color: 'var(--text-secondary)' }}>Qty</th>
                      <th style={{ textAlign: 'right', padding: '1rem 0', fontWeight: '600', color: 'var(--text-secondary)' }}>Price</th>
                      <th style={{ textAlign: 'right', padding: '1rem 0', fontWeight: '600', color: 'var(--text-secondary)' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid var(--bg-main)' }}>
                        <td style={{ padding: '0.75rem 0' }}>{item.name || 'Product'}</td>
                        <td style={{ textAlign: 'right', padding: '0.75rem 0' }}>{item.quantity}</td>
                        <td style={{ textAlign: 'right', padding: '0.75rem 0' }}>Rs. {item.price.toLocaleString()}</td>
                        <td style={{ textAlign: 'right', padding: '0.75rem 0' }}>Rs. {item.total.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', borderTop: '2px solid var(--border-color)', paddingTop: '1.5rem' }}>
                  <div>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Subtotal</p>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-main)', margin: '0' }}>Rs. {calculateSubtotal().toLocaleString()}</h2>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px', marginTop: '1rem' }}>Tax ({tax}%)</p>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-main)', margin: '0' }}>Rs. {calculateTax().toLocaleString()}</h2>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px', marginTop: '1rem' }}>Discount ({discount}%)</p>
                    <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--danger)', margin: '0' }}>- Rs. {calculateDiscount().toLocaleString()}</h2>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Grand Total</p>
                    <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--primary-color)', margin: '0' }}>Rs. {calculateGrandTotal().toLocaleString()}</h2>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ backgroundColor: '#ffffff', padding: '2rem', borderRadius: '12px', textAlign: 'center' }}>
                <h2>Print Ready View</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Click "Save & Print" to generate the final PDF.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}