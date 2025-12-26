// src/components/Navbar.jsx
import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()

  const readAuth = () => ({
    userId: localStorage.getItem('userId'),
    username: localStorage.getItem('username'),
    userRole: (localStorage.getItem('userRole') || '').toUpperCase() || null,
  })

  const [auth, setAuth] = useState(readAuth())

  useEffect(() => {
    // When component mounts, read storage
    setAuth(readAuth())

    // Listen for a custom event we fire from Login/Logout (helps same-tab)
    const onAuthChanged = () => setAuth(readAuth())

    // Listen for storage events (other tabs)
    const onStorage = (e) => {
      if (['userId', 'username', 'userRole'].includes(e.key)) {
        setAuth(readAuth())
      }
    }

    window.addEventListener('authChanged', onAuthChanged)
    window.addEventListener('storage', onStorage)

    return () => {
      window.removeEventListener('authChanged', onAuthChanged)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const handleLogout = () => {
    // Clear auth-only keys
    localStorage.removeItem('userId')
    localStorage.removeItem('username')
    localStorage.removeItem('userRole')

    // Notify other components in same tab
    window.dispatchEvent(new Event('authChanged'))

    // Navigate to login page
    navigate('/', { replace: true })
  }

  const isUploader = auth.userRole === 'UPLOADER'
  const onAuthPages = location.pathname === '/' || location.pathname === '/register'

  // Optionally hide navbar on login/register — comment out the next lines if you want navbar visible everywhere
  // if (onAuthPages) return null

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-4 flex justify-between items-center shadow-md">
      <Link to="/dashboard" className="text-2xl font-bold flex items-center gap-3">
        <span className="text-2xl">🚀</span>
        Tech Showcase
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="hover:underline">
          Dashboard
        </Link>

        {isUploader && (
          <Link
            to="/create-project"
            className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            ➕ Add Project
          </Link>
        )}

        <div className="text-sm text-right">
          <p className="font-semibold">{auth.username || 'Guest'}</p>
          <p className="text-xs opacity-75">{auth.userRole || ''}</p>
        </div>

        {auth.username ? (
          <button
            onClick={handleLogout}
            className="bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700 font-semibold transition"
          >
            Logout
          </button>
        ) : (
          <Link
            to="/"
            className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  )
}
