import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { applicationService, jobService } from '../services'
import { useAuth } from '../context/AuthContext'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import {
  Briefcase, CheckSquare, TrendingUp, MessageSquare,
  FileText, ArrowRight, Zap
} from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  applied: '#6366f1',
  interview: '#f59e0b',
  rejected: '#ef4444',
  offer: '#10b981',
  accepted: '#059669',
  withdrawn: '#9ca3af',
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentJobs, setRecentJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      applicationService.dashboard(),
      jobService.search({ page: 1, page_size: 5 }),
    ])
      .then(([dashData, jobData]) => {
        setStats(dashData)
        setRecentJobs(jobData.jobs || [])
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const chartData = stats
    ? Object.entries(STATUS_COLORS).map(([key, color]) => ({
        name: key.charAt(0).toUpperCase() + key.slice(1),
        value: stats[key] || 0,
        color,
      })).filter((d) => d.value > 0)
    : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.full_name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your job search overview</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <QuickAction to="/jobs" icon={<Briefcase className="w-5 h-5" />} label="Browse Jobs" color="bg-brand-600" />
        <QuickAction to="/resume" icon={<FileText className="w-5 h-5" />} label="Upload Resume" color="bg-indigo-500" />
        <QuickAction to="/applications" icon={<CheckSquare className="w-5 h-5" />} label="Track Applications" color="bg-emerald-600" />
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Applied" value={stats.total} icon={<Briefcase />} color="text-brand-600" />
          <StatCard label="Interviews" value={stats.interview || 0} icon={<MessageSquare />} color="text-amber-500" />
          <StatCard label="Response Rate" value={`${stats.response_rate}%`} icon={<TrendingUp />} color="text-emerald-500" />
          <StatCard label="Interview Rate" value={`${stats.interview_rate}%`} icon={<Zap />} color="text-purple-500" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        {chartData.length > 0 && (
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Application Status</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Jobs */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Recent Jobs</h2>
            <Link to="/jobs" className="text-sm text-brand-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentJobs.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No jobs fetched yet.</p>
              <Link to="/jobs" className="text-sm text-brand-600 hover:underline mt-1 block">
                Fetch jobs →
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {recentJobs.map((job) => (
                <li key={job.id}>
                  <Link to={`/jobs/${job.id}`}
                    className="flex items-start justify-between gap-2 hover:bg-gray-50 rounded-lg p-2 -mx-2 transition-colors">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{job.title}</div>
                      <div className="text-xs text-gray-500">{job.company} · {job.location}</div>
                    </div>
                    <span className="badge bg-brand-50 text-brand-700 shrink-0">{job.source}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`${color} opacity-80`}>{icon}</div>
      <div>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        <div className="text-xs text-gray-500">{label}</div>
      </div>
    </div>
  )
}

function QuickAction({ to, icon, label, color }) {
  return (
    <Link to={to}
      className={`${color} text-white rounded-xl p-4 flex items-center gap-3 font-medium hover:opacity-90 transition-opacity`}>
      {icon}
      {label}
      <ArrowRight className="w-4 h-4 ml-auto" />
    </Link>
  )
}

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
    </div>
  )
}
