import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api'

export default function EditProject() {
  const { id } = useParams()
  const navigate = useNavigate()
  const userId = localStorage.getItem('userId')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [project, setProject] = useState(null)

  useEffect(() => { fetchProject() }, [])

  const fetchProject = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/api/projects/${id}`)
      const p = res.data
      // Authorization check
      if (`${p.authorId}` !== `${userId}`) {
        alert('Not authorized to edit this project')
        navigate('/dashboard')
        return
      }
      setProject({
        title: p.title || '',
        summary: p.summary || '',
        githubUrl: p.githubUrl || '',
        demoUrl: p.demoUrl || '',
        visibility: p.visibility || 'public',
        sections: (p.sections || []).map((s) => ({ title: s.title, content: s.content }))
      })
    } catch (err) {
      console.error(err)
      setError(err?.response?.data?.message || 'Failed to load project')
    } finally {
      setLoading(false)
    }
  }

  const updateSection = (i, key, val) => setProject((pr) => ({ ...pr, sections: pr.sections.map((s, idx) => idx === i ? { ...s, [key]: val } : s) }))
  const addSection = () => setProject((pr) => ({ ...pr, sections: [...pr.sections, { title: 'Custom', content: '' }] }))
  const removeSection = (i) => setProject((pr) => ({ ...pr, sections: pr.sections.filter((_, idx) => idx !== i) }))

  const onSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const filtered = project.sections.filter((s) => s.title && s.content && s.content.trim() !== '')
      const payload = { title: project.title, summary: project.summary, githubUrl: project.githubUrl, demoUrl: project.demoUrl, visibility: project.visibility, sections: filtered }
      await api.put(`/api/projects/update/${id}?userId=${userId}`, payload)
      alert('Project updated!')
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
      setError(err?.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div>Loading...</div>
  if (!project) return <div className="p-4">Not found</div>

  return (
    <div className="max-w-3xl mx-auto card">
      <h2 className="text-2xl font-semibold mb-3">Edit Project</h2>
      {error && <div className="mb-3 p-2 bg-red-100 text-red-700 rounded">{error}</div>}
      <form onSubmit={onSave} className="space-y-4">
        <div>
          <label className="text-sm block mb-1">Title</label>
          <input className="input-field" value={project.title} onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))} />
        </div>
        <div>
          <label className="text-sm block mb-1">Summary</label>
          <textarea className="input-field" value={project.summary} onChange={(e) => setProject((p) => ({ ...p, summary: e.target.value }))} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input className="input-field" placeholder="GitHub URL" value={project.githubUrl} onChange={(e) => setProject((p) => ({ ...p, githubUrl: e.target.value }))} />
          <input className="input-field" placeholder="Demo URL" value={project.demoUrl} onChange={(e) => setProject((p) => ({ ...p, demoUrl: e.target.value }))} />
        </div>

        <div>
          <label className="text-sm block mb-1">Visibility</label>
          <select className="input-field" value={project.visibility} onChange={(e) => setProject((p) => ({ ...p, visibility: e.target.value }))}>
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="unlisted">Unlisted</option>
          </select>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Sections</h3>
          <div className="space-y-4">
            {project.sections.map((s, idx) => (
              <div key={idx} className="p-3 border rounded">
                <div className="flex items-center justify-between mb-2">
                  <input value={s.title} onChange={(e) => updateSection(idx, 'title', e.target.value)} className="input-field w-2/3" />
                  <button type="button" onClick={() => removeSection(idx)} className="text-sm text-red-600">Remove</button>
                </div>
                <textarea value={s.content} onChange={(e) => updateSection(idx, 'content', e.target.value)} className="input-field h-28" />
              </div>
            ))}
          </div>

          <div className="mt-3">
            <button type="button" onClick={addSection} className="btn-secondary">+ Add Custom Section</button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </form>
    </div>
  )
}
