import { useState, useEffect } from 'react'
import { THEMES, applyTheme } from '../../lib/themes'

export default function ThemeSwitcher({ compact = false }) {
  const [activeTheme, setActiveTheme] = useState(() => localStorage.getItem('themeName') || THEMES[0].name)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true')

  useEffect(() => {
    const found = THEMES.find((t) => t.name === activeTheme) || THEMES[0]
    applyTheme(found, darkMode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePick = (theme) => {
    setActiveTheme(theme.name)
    applyTheme(theme, darkMode)
  }

  const handleModeToggle = (mode) => {
    setDarkMode(mode)
    const found = THEMES.find((t) => t.name === activeTheme) || THEMES[0]
    applyTheme(found, mode)
  }

  return (
    <div className="card" style={{ padding: compact ? '1.25rem' : '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '16px', color: 'var(--text-main)' }}>App Theme</h2>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            className={darkMode ? 'btn-secondary' : 'btn-primary'}
            onClick={() => handleModeToggle(false)}
            style={{ padding: '6px 14px', fontSize: '12.5px' }}
          >
            Light
          </button>
          <button
            className={darkMode ? 'btn-primary' : 'btn-secondary'}
            onClick={() => handleModeToggle(true)}
            style={{ padding: '6px 14px', fontSize: '12.5px' }}
          >
            Dark
          </button>
        </div>
      </div>

      <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: 0, marginBottom: '14px' }}>
        Click any theme below — it changes color across the whole app instantly, including the sidebar.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${compact ? 2 : 4}, 1fr)`, gap: '10px' }}>
        {THEMES.map((theme) => {
          const isActive = activeTheme === theme.name
          return (
            <button
              key={theme.name}
              onClick={() => handlePick(theme)}
              style={{
                padding: '12px 10px',
                borderRadius: 'var(--radius-md)',
                border: isActive ? '2px solid var(--text-main)' : '2px solid transparent',
                cursor: 'pointer',
                textAlign: 'left',
                backgroundColor: 'var(--bg-main)',
              }}
            >
              <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                <span style={{ width: '18px', height: '18px', borderRadius: '5px', backgroundColor: theme.primary, display: 'inline-block' }} />
                <span style={{ width: '18px', height: '18px', borderRadius: '5px', backgroundColor: theme.sidebar, display: 'inline-block' }} />
              </div>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-main)' }}>
                {theme.name} {isActive && '✓'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
