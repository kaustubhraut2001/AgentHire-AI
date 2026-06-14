import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services'
import toast from 'react-hot-toast'
import { User, Plus, X } from 'lucide-react'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    linkedin_url: user?.linkedin_url || '',
    github_url: user?.github_url || '',
    portfolio_url: user?.portfolio_url || '',
    preferred_titles: user?.preferred_titles || [],
    preferred_locations: user?.preferred_locations || [],
    skills: user?.skills || [],
  })
  const [saving, setSaving] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newLocation, setNewLocation] = useState('')
  const [newSkill, setNewSkill] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const addTag = (field, value, setter) => {
    const trimmed = value.trim()
    if (!trimmed || form[field].includes(trimmed)) return
    setForm({ ...form, [field]: [...form[field], trimmed] })
    setter('')
  }

  const removeTag = (field, idx) => {
    setForm({ ...form, [field]: form[field].filter((_, i) => i !== idx) })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await authService.updateProfile(form)
      await refreshUser()
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-brand-600 flex items-center justify-center text-white text-xl font-bold">
          {user?.full_name?.[0] || user?.email?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{user?.full_name || 'Your Profile'}</h1>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Info */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Basic Information</h2>
          <div>
            <label className="label">Full Name</label>
            <input name="full_name" className="input" value={form.full_name} onChange={handleChange} />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input name="linkedin_url" className="input" value={form.linkedin_url} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
          </div>
          <div>
            <label className="label">GitHub URL</label>
            <input name="github_url" className="input" value={form.github_url} onChange={handleChange} placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="label">Portfolio URL</label>
            <input name="portfolio_url" className="input" value={form.portfolio_url} onChange={handleChange} placeholder="https://yoursite.com" />
          </div>
        </div>

        {/* Job Preferences */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Job Preferences</h2>

          <TagInput
            label="Preferred Job Titles"
            tags={form.preferred_titles}
            value={newTitle}
            onChange={setNewTitle}
            onAdd={() => addTag('preferred_titles', newTitle, setNewTitle)}
            onRemove={(i) => removeTag('preferred_titles', i)}
            placeholder="e.g. Software Engineer"
          />

          <TagInput
            label="Preferred Locations"
            tags={form.preferred_locations}
            value={newLocation}
            onChange={setNewLocation}
            onAdd={() => addTag('preferred_locations', newLocation, setNewLocation)}
            onRemove={(i) => removeTag('preferred_locations', i)}
            placeholder="e.g. Remote, New York"
          />

          <TagInput
            label="Skills"
            tags={form.skills}
            value={newSkill}
            onChange={setNewSkill}
            onAdd={() => addTag('skills', newSkill, setNewSkill)}
            onRemove={(i) => removeTag('skills', i)}
            placeholder="e.g. Python, React"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  )
}

function TagInput({ label, tags, value, onChange, onAdd, onRemove, placeholder }) {
  const handleKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); onAdd() } }
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex gap-2 mb-2">
        <input
          className="input flex-1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder}
        />
        <button type="button" onClick={onAdd} className="btn-secondary px-3">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, i) => (
          <span key={i} className="badge bg-brand-50 text-brand-700 gap-1 pr-1">
            {tag}
            <button type="button" onClick={() => onRemove(i)} className="hover:text-red-500">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}
