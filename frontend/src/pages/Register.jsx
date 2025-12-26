import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', role: 'viewer' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const setField = (k, v) => setForm((s) => ({ ...s, [k]: v }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!form.username || !form.email || !form.password) {
      setError('Please fill required fields')
      return
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      await api.post('/api/auth/register', {
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role
      })
      alert('Registration successful! Please login.')
      navigate('/')
    } catch (err) {
      console.error(err)
      setError(err?.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen px-4">
      <div className="max-w-2xl w-full card">
        <h2 className="text-2xl font-semibold mb-3">Create an account</h2>

        {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm block mb-1">Username</label>
              <input className="input-field" value={form.username} onChange={(e) => setField('username', e.target.value)} />
            </div>
            <div>
              <label className="text-sm block mb-1">Email</label>
              <input type="email" className="input-field" value={form.email} onChange={(e) => setField('email', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm block mb-1">Password</label>
              <input type="password" className="input-field" value={form.password} onChange={(e) => setField('password', e.target.value)} />
            </div>
            <div>
              <label className="text-sm block mb-1">Confirm Password</label>
              <input type="password" className="input-field" value={form.confirm} onChange={(e) => setField('confirm', e.target.value)} />
            </div>
          </div>

          <div>
            <label className="text-sm block mb-2">Choose role</label>
            <div className="flex gap-4">
              <label className={`p-3 rounded-lg border ${form.role === 'uploader' ? 'border-blue-400 bg-blue-50' : 'border-gray-200'} cursor-pointer flex-1`}>
                <input className="hidden" type="radio" name="role" value="uploader" checked={form.role === 'uploader'} onChange={() => setField('role', 'uploader')} />
                <div className="text-lg font-semibold">📝 Uploader</div>
                <div className="text-sm text-gray-500">Create and edit project journeys</div>
              </label>
              <label className={`p-3 rounded-lg border ${form.role === 'viewer' ? 'border-blue-400 bg-blue-50' : 'border-gray-200'} cursor-pointer flex-1`}>
                <input className="hidden" type="radio" name="role" value="viewer" checked={form.role === 'viewer'} onChange={() => setField('role', 'viewer')} />
                <div className="text-lg font-semibold">👁️ Viewer</div>
                <div className="text-sm text-gray-500">View projects and journeys</div>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create account'}
              </button>
            </div>
            <div>
              <Link to="/" className="text-sm text-blue-600">Back to login</Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
