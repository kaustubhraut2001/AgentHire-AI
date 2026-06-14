import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { jobService, resumeService, applicationService } from '../services'
import toast from 'react-hot-toast'
import {
  MapPin, DollarSign, ExternalLink, Briefcase,
  Zap, FileText, CheckSquare, Loader, ArrowLeft, Building
} from 'lucide-react'

export default function JobDetailsPage() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [resumes, setResumes] = useState([])
  const [selectedResume, setSelectedResume] = useState('')
  const [applying, setApplying] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([jobService.get(jobId), resumeService.list()])
      .then(([jobData, resumeData]) => {
        setJob(jobData)
        setResumes(resumeData)
        const master = resumeData.find((r) => r.is_master)
        if (master) setSelectedResume(master.id)
        else if (resumeData.length > 0) setSelectedResume(resumeData[0].id)
      })
      .catch(() => toast.error('Failed to load job'))
      .finally(() => setLoading(false))
  }, [jobId])

  const handleApply = async () => {
    setApplying(true)
    try {
      const app = await applicationService.create({ job_id: jobId })
      toast.success('Application tracked!')
      navigate('/applications')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to track application')
    } finally {
      setApplying(false)
    }
  }

  if (loading) return (
    <div className="flex justify-center py-20">
      <Loader className="w-8 h-8 animate-spin text-brand-500" />
    </div>
  )

  if (!job) return (
    <div className="card text-center py-16">
      <p className="text-gray-500">Job not found</p>
      <Link to="/jobs" className="text-brand-600 hover:underline text-sm mt-2 block">← Back to Jobs</Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/jobs" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>

      {/* Job Header */}
      <div className="card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="flex items-center gap-1 text-gray-600">
                <Building className="w-4 h-4" /> {job.company}
              </span>
              {job.location && (
                <span className="flex items-center gap-1 text-gray-500 text-sm">
                  <MapPin className="w-3.5 h-3.5" /> {job.location}
                </span>
              )}
              {job.salary && (
                <span className="flex items-center gap-1 text-gray-500 text-sm">
                  <DollarSign className="w-3.5 h-3.5" /> {job.salary}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {job.url && (
              <a href={job.url} target="_blank" rel="noopener noreferrer"
                className="btn-secondary flex items-center gap-1 text-sm">
                Apply on {job.source} <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <button onClick={handleApply} disabled={applying}
              className="btn-primary text-sm flex items-center gap-1">
              {applying ? <Loader className="w-3 h-3 animate-spin" /> : <CheckSquare className="w-3 h-3" />}
              Track Application
            </button>
          </div>
        </div>

        {/* Skills */}
        {job.skills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.skills.map((s, i) => (
              <span key={i} className="badge bg-brand-50 text-brand-700">{s}</span>
            ))}
          </div>
        )}
      </div>

      {/* AI Actions */}
      {resumes.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">AI Actions</h2>
          <div className="mb-4">
            <label className="label">Select Resume</label>
            <select className="input" value={selectedResume}
              onChange={(e) => setSelectedResume(e.target.value)}>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.original_filename} {r.is_master ? '(Master)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to={`/match/${jobId}?resume_id=${selectedResume}`}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Zap className="w-4 h-4" /> Match Analysis
            </Link>
            <Link
              to={`/tailor/${jobId}?resume_id=${selectedResume}`}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <FileText className="w-4 h-4" /> Tailor Resume
            </Link>
          </div>
        </div>
      )}

      {/* Job Description */}
      {job.description && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Job Description</h2>
          <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
            {job.description}
          </div>
        </div>
      )}
    </div>
  )
}
