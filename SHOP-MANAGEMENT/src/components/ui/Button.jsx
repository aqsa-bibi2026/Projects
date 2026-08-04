// Reusable button that respects the color picked in Settings.
// variant: 'primary' | 'secondary' | 'danger' | 'success'
export default function Button({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  disabled = false,
  style = {},
  ...rest
}) {
  const variants = {
    primary: {
      backgroundColor: 'var(--primary-color)',
      color: '#fff',
      border: 'none',
    },
    secondary: {
      backgroundColor: 'var(--bg-card)',
      color: 'var(--text-main)',
      border: '1px solid var(--border-color)',
    },
    danger: {
      backgroundColor: 'var(--danger)',
      color: '#fff',
      border: 'none',
    },
    success: {
      backgroundColor: 'var(--success)',
      color: '#fff',
      border: 'none',
    },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '10px 20px',
        borderRadius: 'var(--radius-md)',
        fontSize: '14px',
        fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'opacity 0.15s ease, transform 0.1s ease',
        ...variants[variant],
        ...style,
      }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = 'scale(0.98)' }}
      onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
      {...rest}
    >
      {children}
    </button>
  )
}
