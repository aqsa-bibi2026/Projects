import { useState } from 'react'
import ThemeSwitcher from '../components/ui/ThemeSwitcher'

export default function Settings() {
  const [saved, setSaved] = useState(false)
  const [shopName, setShopName] = useState(() => localStorage.getItem('shopName') || 'My Shop')
  const [contact, setContact] = useState(() => localStorage.getItem('shopContact') || '')
  const [address, setAddress] = useState(() => localStorage.getItem('shopAddress') || '')

  const handleSaveInfo = () => {
    localStorage.setItem('shopName', shopName)
    localStorage.setItem('shopContact', contact)
    localStorage.setItem('shopAddress', address)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '900px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
          Settings
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '14px' }}>
          Shop details and appearance.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {/* Theme — same widget shown on the Dashboard, so changes match everywhere */}
        <ThemeSwitcher />

        {/* Shop Information */}
        <div className="card">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '16px', color: 'var(--text-main)' }}>Shop Information</h2>
          </div>
          <div className="card-body">
            <div className="form-row" style={{ marginBottom: '0.25rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Shop Name</label>
                <input type="text" value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="e.g. Ahmed General Store" />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Contact Number</label>
                <input type="tel" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="03XX-XXXXXXX" />
              </div>
            </div>
            <div className="form-group">
              <label>Shop Address</label>
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} style={{ minHeight: '70px' }} placeholder="Street, City" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-primary" onClick={handleSaveInfo} style={{ minWidth: '160px' }}>
                {saved ? '✓ Saved' : 'Save Shop Info'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
