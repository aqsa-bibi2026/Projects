// Reusable modal dialog used by Add/Edit forms across the app.
export default function Modal({ title, children, onClose, maxWidth = '500px' }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-card)', padding: '2rem', borderRadius: 'var(--radius-lg)',
          width: '90%', maxWidth, maxHeight: '90vh', overflow: 'auto',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)',
        }}
      >
        {title && (
          <h2 style={{ marginTop: 0, marginBottom: '1.5rem', fontSize: '20px', color: 'var(--text-main)' }}>
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  )
}
