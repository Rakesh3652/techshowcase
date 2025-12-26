import React, { useEffect, useState } from 'react'
import api from '../api'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()
  const userId = localStorage.getItem('userId')
  const userRole = localStorage.getItem('userRole')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/api/projects/all')
      setProjects(res.data || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  const displayed = filter === 'my' ? projects.filter((p) => `${p.authorId}` === `${userId}`) : projects

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-500 mt-1">Explore project journeys</p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setFilter('all')} className={`px-3 py-2 rounded ${filter === 'all' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100'}`}>All Projects</button>
          {userRole === 'uploader' && <button onClick={() => setFilter('my')} className={`px-3 py-2 rounded ${filter === 'my' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100'}`}>My Projects</button>}
          <button onClick={fetchProjects} className="btn-secondary">Refresh</button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading projects...</div>
      ) : error ? (
        <div className="p-4 bg-red-100 text-red-700 rounded">{error}</div>
      ) : displayed.length === 0 ? (
        <div className="p-6 bg-white rounded shadow text-gray-600">No projects yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((p) => (
            <div key={p.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{p.title}</h3>
                  <div className="text-sm text-gray-500">{p.summary || 'No summary provided'}</div>
                </div>
                <div className={`px-2 py-1 text-xs rounded ${p.visibility === 'public' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.visibility || 'private'}</div>
              </div>

              <div className="mt-3 text-sm text-gray-600">
                <div>Author: {p.authorName || p.author}</div>
                <div>Sections: {p.sections ? p.sections.length : '—'}</div>
              </div>

              <div className="mt-4 flex gap-2">
                <button onClick={() => navigate(`/project/${p.id}`)} className="btn-secondary">View Journey</button>
                {`${p.authorId}` === `${userId}` && (
                  <button onClick={() => navigate(`/edit-project/${p.id}`)} className="btn-primary">Edit</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
