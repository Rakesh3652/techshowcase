import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api'

export default function ProjectView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const userId = localStorage.getItem('userId')
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('sections')

  useEffect(() => { fetchProject() }, [])

  const fetchProject = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/api/projects/${id}`)
      setProject(res.data)
    } catch (err) {
      console.error(err)
      setError(err?.response?.data?.message || 'Failed to load project')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Loading...</div>
  if (error) return <div className="p-4 bg-red-100 text-red-700 rounded">{error}</div>
  if (!project) return <div>Not found</div>

  const isAuthor = `${project.authorId}` === `${userId}`

  return (
    <div>
      <div className="rounded-xl p-6 mb-6" style={{ background: 'linear-gradient(90deg,#2563eb 0%,#1d4ed8 100%)', color: 'white' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{project.title} <span className="text-lg ml-2">📄</span></h1>
            <div className="mt-2 text-sm">{project.summary}</div>
            <div className="mt-3 text-sm">Author: {project.authorName || project.author}</div>
            <div className="mt-1 text-sm">Visibility: {project.visibility}</div>
            <div className="mt-3 flex gap-3">
              {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-secondary">🔗 GitHub</a>}
              {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer" className="btn-secondary">🚀 Demo</a>}
            </div>
          </div>
          <div>
            <div className="text-right">
              {isAuthor && <button onClick={() => navigate(`/edit-project/${project.id}`)} className="btn-primary mb-2">Edit Project</button>}
              <button onClick={() => navigate('/dashboard')} className="btn-secondary">Back to Dashboard</button>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex gap-3">
          <button onClick={() => setActiveTab('sections')} className={`px-3 py-2 rounded ${activeTab === 'sections' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100'}`}>Individual Sections</button>
          <button onClick={() => setActiveTab('combined')} className={`px-3 py-2 rounded ${activeTab === 'combined' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100'}`}>Combined Journey</button>
        </div>
      </div>

      {activeTab === 'sections' ? (
        <div className="space-y-4">
          {(project.sections || []).map((s, idx) => (
            <div key={idx} className="card">
              <div className="flex items-start gap-3">
                <div className="text-2xl font-bold">{idx + 1}.</div>
                <div>
                  <h3 className="font-semibold">{s.title}</h3>
                  <div className="mt-2 text-gray-700">{s.content}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div>
            {(project.sections || []).map((s, idx) => (
              <div key={idx} className="mb-4">
                <h3 className="font-semibold text-lg">{s.title}</h3>
                <div className="mt-2 text-gray-700">{s.content}</div>
                <hr className="my-4" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
