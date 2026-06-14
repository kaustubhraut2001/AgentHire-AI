import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { jobService } from '../services'
import toast from 'react-hot-toast'
import {
  Briefcase, MapPin, DollarSign, ExternalLink, Search,
  RefreshCw, ChevronLeft, ChevronRight, Loader
} from 'lucide-react'

const SOURCES = ['', 'linkedin', 'greenhouse', 'lever', 'wellfound']

export default function JobsListPage() {
  const [jobs, setJobs] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [fetching, setFetching] = useState(false)
  const [filters, setFilters] = useState({ query: '', location: '', source: '' })
  const [debouncedFilters, setDebouncedFilters] = useState(filters)

  // Debounce filter input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedFilters(filters), 500)
    return () => clearTimeout(t)
  }, [filters])

  const loadJobs = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, page_size: 20, ...debouncedFilters }
      if (!params.query) delete params.query
      if (!params.location) delete params.location
      if (!params.source) delete params.source
      const data = await jobService.search(params)
      setJobs(data.jobs || [])
      setTotal(data.total || 0)
      setPages(data.pages || 1)
    } catch {
      toast.error('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }, [page, debouncedFilters])

  useEffect(() => { loadJobs() }, [loadJobs])

  const handleFetch = async () => {
    setFetching(true)
    try {
      await jobService.fetch(filters.query || 'Software Engineer', filters.location)
      toast.success('Job fetch started! Refreshing in 3s...')
      setTimeout(loadJobs, 3000)
    } catch {
      toast.error('Failed to trigger job fetch')
    } finally {
      setFetching(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="text-gray-500 text-sm mt-1">{total} jobs available</p>
        </div>
        <button onClick={handleFetch} disabled={fetching} className="btn-primary flex items-center gap-2">
          {fetching ? <Loader className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {fetching ? 'Fetching...' : 'Fetch New Jobs'}
        </button>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search jobs, companies..."
            value={filters.query}
            onChange={(e) => { setFilters({ ...filters, query: e.target.value }); setPage(1) }}
          />
        </div>
        <div className="relative min-w-36">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Location"
            value={filters.location}
            onChange={(e) => { setFilters({ ...filters, location: e.target.value }); setPage(1) }}
          />
        </div>
        <select
          className="input w-auto min-w-36"
          value={filters.source}
          onChange={(e) => { setFilters({ ...filters, source: e.target.value }); setPage(1) }}
        >
          {SOURCES.map((s) => (
            <option key={s} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Sources'}</option>
          ))}
        </select>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="card text-center py-16">
          <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 font-medium">No jobs found</p>
          <p className="text-sm text-gray-400 mt-1">Try fetching new jobs or changing filters</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {pages} · {total} results
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary flex items-center gap-1 text-sm"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="btn-secondary flex items-center gap-1 text-sm"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function JobCard({ job }) {
  const sourceColors = {
    linkedin: 'bg-blue-50 text-blue-700',
    greenhouse: 'bg-green-50 text-green-700',
    lever: 'bg-purple-50 text-purple-700',
    wellfound: 'bg-orange-50 text-orange-700',
  }

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <Link to={`/jobs/${job.id}`}
            className="font-semibold text-gray-900 hover:text-brand-600 transition-colors line-clamp-1">
            {job.title}
          </Link>
          <p className="text-sm text-gray-600 mt-0.5">{job.company}</p>
        </div>
        <span className={`badge shrink-0 ${sourceColors[job.source] || 'bg-gray-100 text-gray-600'}`}>
          {job.source}
        </span>
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500 mb-3 flex-wrap">
        {job.location && (
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {job.location}
          </span>
        )}
        {job.salary && (
          <span className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" /> {job.salary}
          </span>
        )}
      </div>

      {job.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {job.skills.slice(0, 5).map((s, i) => (
            <span key={i} className="badge bg-gray-100 text-gray-600 text-xs">{s}</span>
          ))}
          {job.skills.length > 5 && (
            <span className="badge bg-gray-100 text-gray-500 text-xs">+{job.skills.length - 5}</span>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
        <Link to={`/jobs/${job.id}`} className="btn-primary text-xs flex-1 text-center">
          View & Match
        </Link>
        {job.url && (
          <a href={job.url} target="_blank" rel="noopener noreferrer"
            className="btn-secondary text-xs flex items-center gap-1">
            Apply <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  )
}
