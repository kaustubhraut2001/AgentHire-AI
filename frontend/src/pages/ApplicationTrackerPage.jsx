import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { applicationService } from '../services'
import toast from 'react-hot-toast'
import {
  CheckSquare, Briefcase, TrendingUp, Calendar,
  Edit3, Trash2, ChevronDown, Loader, Plus, X
} from 'lucide-react'

const STATUSES = ['applied', 'interview', 'rejected', 'offer', 'accepted', 'withdrawn']
const STATUS_STYLES = {
  applied: 'bg-brand-50 text-brand-700',
  interview: 'bg-amber-50 text-amber-700',
  rejected: 'bg-red-50 text-red-700',
  offer: 'bg-emerald-50 text-emerald-700',
  accepted: 'bg-green-100 text-green-800',
  withdrawn: 'bg-gray-100 text-gray-500',
}

export default function ApplicationTrackerPage() {
  const [apps, setApps] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState({})
  const [saving, setSaving] = useState(false)
  const [filterStatus, setFilterStatus] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [appData, dashData] = await Promise.all([
        applicationService.list(),
        applicationService.dashboard(),
      ])
      setApps(appData)
      setStats(dashData)
    } catch {
      toast.error('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const startEdit = (app) => {
    setEditingId(app.id)
    setEditData({
      status: app.status,
      notes: app.notes || '',
      recruiter_name: app.recruiter_name || '',
      recruiter_email: app.recruiter_email || '',
      follow_up_date: app.follow_up_date || '',
    })
  }

  const saveEdit = async (appId) => {
    setSaving(true)
    try {
      const updated = await applicationService.update(appId, editData)
      setApps((prev) => prev.map((a) => (a.id === appId ? updated : a)))
      setEditingId(null)
      toast.success('Updated!')
    } catch {
      toast.error('Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const deleteApp = async (appId) => {
    if (!confirm('Delete this application?')) return
    try {
      await applicationService.delete(appId)
      setApps((prev) => prev.filter((a) => a.id !== appId))
      toast.success('Deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const filtered = filterStatus ? apps.filter((a) => a.status === filterStatus) : apps

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Application Tracker</h1>
        <p className="text-gray-500 mt-1">Track and manage all your job applications</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total" value={stats.total} color="bg-brand-50 text-brand-700" />
          <StatCard label="Interviews" value={stats.interview || 0} color="bg-amber-50 text-amber-700" />
          <StatCard label="Response Rate" value={`${stats.response_rate}%`} color="bg-blue-50 text-blue-700" />
          <StatCard label="Offers" value={stats.offer || 0} color="bg-emerald-50 text-emerald-700" />
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm text-gray-500">Filter:</span>
        <button
          onClick={() => setFilterStatus('')}
          className={`badge cursor-pointer ${!filterStatus ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600'}`}
        >
          All ({apps.length})
        </button>
        {STATUSES.map((s) => {
          const count = apps.filter((a) => a.status === s).length
          if (!count) return null
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
              className={`badge cursor-pointer ${filterStatus === s ? 'bg-brand-600 text-white' : STATUS_STYLES[s]}`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)} ({count})
            </button>
          )
        })}
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <CheckSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 font-medium">No applications yet</p>
          <Link to="/jobs" className="text-sm text-brand-600 hover:underline mt-1 block">
            Browse jobs to start applying →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <ApplicationRow
              key={app.id}
              app={app}
              editing={editingId === app.id}
              editData={editData}
              onEditChange={(field, val) => setEditData({ ...editData, [field]: val })}
              onStartEdit={() => startEdit(app)}
              onSave={() => saveEdit(app.id)}
              onCancel={() => setEditingId(null)}
              onDelete={() => deleteApp(app.id)}
              saving={saving}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, color }) {
  return (
    <div className={`rounded-xl p-4 ${color}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs font-medium mt-0.5 opacity-80">{label}</div>
    </div>
  )
}

function ApplicationRow({ app, editing, editData, onEditChange, onStartEdit, onSave, onCancel, onDelete, saving }) {
  return (
    <div className="card">
      {!editing ? (
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`badge ${STATUS_STYLES[app.status]}`}>
                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
              </span>
              <Link to={`/jobs/${app.job_id}`}
                className="font-medium text-gray-900 hover:text-brand-600 text-sm">
                View Job
              </Link>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Applied {new Date(app.applied_at).toLocaleDateString()}
              {app.recruiter_name && ` · Recruiter: ${app.recruiter_name}`}
              {app.follow_up_date && ` · Follow up: ${new Date(app.follow_up_date).toLocaleDateString()}`}
            </p>
            {app.notes && <p className="text-sm text-gray-600 mt-1 italic">"{app.notes}"</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link to={`/outreach/${app.id}`} className="btn-secondary text-xs">
              Outreach
            </Link>
            <button onClick={onStartEdit} className="btn-secondary text-xs flex items-center gap-1">
              <Edit3 className="w-3 h-3" /> Edit
            </button>
            <button onClick={onDelete} className="text-red-400 hover:text-red-600 p-1.5">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="label">Status</label>
              <select className="input" value={editData.status}
                onChange={(e) => onEditChange('status', e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Recruiter Name</label>
              <input className="input" value={editData.recruiter_name}
                onChange={(e) => onEditChange('recruiter_name', e.target.value)} />
            </div>
            <div>
              <label className="label">Follow-up Date</label>
              <input type="date" className="input" value={editData.follow_up_date}
                onChange={(e) => onEditChange('follow_up_date', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={editData.notes}
              onChange={(e) => onEditChange('notes', e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button onClick={onSave} disabled={saving} className="btn-primary text-sm">
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={onCancel} className="btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}
