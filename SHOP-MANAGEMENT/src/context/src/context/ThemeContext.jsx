import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export const useTheme = () => useContext(ThemeContext)

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light')
  const [primaryColor, setPrimaryColor] = useState('#2563eb')

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light'
    const savedColor = localStorage.getItem('primaryColor') || '#2563eb'
    setTheme(savedTheme)
    setPrimaryColor(savedColor)
    document.documentElement.setAttribute('data-theme', savedTheme)
    document.documentElement.style.setProperty('--primary-color', savedColor)
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  const changePrimaryColor = (color) => {
    setPrimaryColor(color)
    localStorage.setItem('primaryColor', color)
    document.documentElement.style.setProperty('--primary-color', color)
  }

  return (
    <ThemeContext.Provider value={{ theme, primaryColor, toggleTheme, changePrimaryColor }}>
      {children}
    </ThemeContext.Provider>
  )
}