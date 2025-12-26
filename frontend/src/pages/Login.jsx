// src/pages/Login.jsx
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api' // your axios instance / base API

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!username || !password) {
      setError('Please enter username and password')
      return
    }
    setLoading(true)
    try {
      const res = await api.post('/api/auth/login', { username, password })
      const data = res.data

      // Logging response helps debug mismatches:
      console.log('Login response:', data)

      // Ensure backend returns the keys below. If backend uses different names, adapt here.
      if (data.userId) localStorage.setItem('userId', String(data.userId))
      if (data.username) localStorage.setItem('username', data.username)
      if (data.role) localStorage.setItem('userRole', String(data.role).toUpperCase())

      // Notify the rest of the app in same tab
      window.dispatchEvent(new Event('authChanged'))

      setLoading(false)
      navigate('/dashboard')
    } catch (err) {
      setLoading(false)
      console.error(err)
      setError(err?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="max-w-md mx-auto mt-20 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-semibold mb-4">Login</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="username"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="password"
          />
        </div>

        {error && <div className="text-red-600 text-sm">{error}</div>}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded font-semibold"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <div className="mt-4 text-sm">
        Don't have an account? <Link to="/register" className="text-blue-600 underline">Register</Link>
      </div>
    </div>
  )
}
