// Reusable text/number/textarea input with a consistent look across all forms.
export default function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  error = '',
  multiline = false,
  style = {},
  ...rest
}) {
  const fieldStyle = {
    width: '100%',
    padding: '10px 12px',
    border: `1px solid ${error ? 'var(--danger)' : 'var(--border-color)'}`,
    borderRadius: 'var(--radius-md)',
    fontSize: '14px',
    backgroundColor: 'var(--bg-card)',
    color: 'var(--text-main)',
    fontFamily: 'inherit',
    ...style,
  }

  return (
    <div style={{ marginBottom: '1rem' }}>
      {label && (
        <label style={{
          display: 'block', marginBottom: '6px', fontSize: '13px',
          fontWeight: 600, color: 'var(--text-main)',
        }}>
          {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
        </label>
      )}

      {multiline ? (
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          style={{ ...fieldStyle, minHeight: '80px', resize: 'vertical' }}
          {...rest}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          style={fieldStyle}
          {...rest}
        />
      )}

      {error && (
        <p style={{ color: 'var(--danger)', fontSize: '12px', marginTop: '4px' }}>{error}</p>
      )}
    </div>
  )
}
