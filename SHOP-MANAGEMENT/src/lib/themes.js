// Theme presets and the apply function live in a plain .js file (not .jsx),
// separate from the ThemeSwitcher component. This keeps ThemeSwitcher.jsx
// as a "components-only" export, which is required for React Fast Refresh
// (Vite/ESLint will warn/error if a component file also exports constants
// or functions).

export const THEMES = [
  { name: 'Emerald Business', primary: '#0f766e', sidebar: '#111827' },
  { name: 'Navy Corporate', primary: '#1e3a5f', sidebar: '#0f172a' },
  { name: 'Charcoal Steel', primary: '#374151', sidebar: '#1f2937' },
  { name: 'Burgundy Classic', primary: '#7c2d3f', sidebar: '#1c1917' },
  { name: 'Royal Purple', primary: '#5b2a86', sidebar: '#1e1b2e' },
  { name: 'Forest Green', primary: '#166534', sidebar: '#14201a' },
  { name: 'Amber Gold', primary: '#b45309', sidebar: '#1c1917' },
  { name: 'Slate Blue', primary: '#3b4d66', sidebar: '#111827' },
]

export function applyTheme(theme, darkMode) {
  document.documentElement.style.setProperty('--primary-color', theme.primary)
  document.documentElement.style.setProperty('--bg-sidebar', theme.sidebar)
  document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
  localStorage.setItem('themeName', theme.name)
  localStorage.setItem('primaryColor', theme.primary)
  localStorage.setItem('sidebarColor', theme.sidebar)
  localStorage.setItem('darkMode', String(darkMode))
}
