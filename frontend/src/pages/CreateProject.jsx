import React, { useState } from 'react'
import api from '../api'
import { useNavigate } from 'react-router-dom'

const defaultSections = [
  'Introduction',
  'Purpose',
  'Methodology',
  'Challenges',
  'Scope',
  'Outcomes',
  'References'
]

export default function CreateProject() {
  const userId = localStorage.getItem('userId')
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [github, setGithub] = useState('')
  const [demo, setDemo] = useState('')
  const [visibility, setVisibility] = useState('public')
  const [sections, setSections] = useState(defaultSections.map((t) => ({ title: t, content: '' })))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const addSection = () => setSections((s) => [...s, { title: 'Custom', content: '' }])
  const removeSection = (i) => setSections((s) => s.filter((_, idx) => idx !== i))
  const updateSection = (i, key, value) => setSections((s) => s.map((sec, idx) => idx === i ? { ...sec, [key]: value } : sec))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!title) { setError('Title is required'); return }
    setLoading(true)
    try {
      const filtered = sections.filter((sec) => sec.title && sec.content && sec.content.trim() !== '')
      const payload = { title, summary, githubUrl: github, demoUrl: demo, visibility, sections: filtered }
      await api.post(`/api/projects/create?userId=${userId}`, payload)
      alert('Project created!')
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
      setError(err?.response?.data?.message || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto card">
      <h2 className="text-2xl font-semibold mb-2">Create Project Journey</h2>
      {error && <div className="mb-3 p-2 bg-red-100 text-red-700 rounded">{error}</div>}
      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <label className="text-sm block mb-1">Project Title *</label>
          <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="text-sm block mb-1">Summary</label>
          <textarea className="input-field" value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input className="input-field" placeholder="GitHub URL" value={github} onChange={(e) => setGithub(e.target.value)} />
          <input className="input-field" placeholder="Demo URL" value={demo} onChange={(e) => setDemo(e.target.value)} />
        </div>

        <div>
          <label className="text-sm block mb-1">Visibility</label>
          <select className="input-field" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="unlisted">Unlisted</option>
          </select>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Sections</h3>
          <div className="space-y-4">
            {sections.map((s, idx) => (
              <div key={idx} className="p-3 border rounded">
                <div className="flex items-center justify-between mb-2">
                  <input value={s.title} onChange={(e) => updateSection(idx, 'title', e.target.value)} className="input-field w-2/3" />
                  {idx >= defaultSections.length && (
                    <button type="button" onClick={() => removeSection(idx)} className="text-sm text-red-600">Remove</button>
                  )}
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
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Project Journey'}</button>
        </div>
      </form>
    </div>
  )
}
