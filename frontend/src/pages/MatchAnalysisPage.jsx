import { useState, useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { jobService, resumeService } from '../services'
import toast from 'react-hot-toast'
import {
  Zap, CheckCircle, XCircle, ArrowLeft, Loader,
  TrendingUp, AlertTriangle
} from 'lucide-react'

export default function MatchAnalysisPage() {
  const { jobId } = useParams()
  const [searchParams] = useSearchParams()
  const resumeId = searchParams.get('resume_id')

  const [job, setJob] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [resumes, setResumes] = useState([])
  const [selectedResume, setSelectedResume] = useState(resumeId || '')

  useEffect(() => {
    Promise.all([jobService.get(jobId), resumeService.list()])
      .then(([j, r]) => {
        setJob(j)
        setResumes(r)
        if (!selectedResume && r.length > 0) {
          setSelectedResume(r.find((x) => x.is_master)?.id || r[0].id)
        }
      })
      .catch(() => toast.error('Failed to load data'))
  }, [jobId])

  const runMatch = async () => {
    if (!selectedResume) { toast.error('Select a resume first'); return }
    setLoading(true)
    setResult(null)
    try {
      const data = await jobService.match(jobId, selectedResume)
      setResult(data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Match failed. Is Ollama running?')
    } finally {
      setLoading(false)
    }
  }

  const scoreColor =
    !result ? 'text-gray-400' :
    result.match_score >= 70 ? 'text-emerald-600' :
    result.match_score >= 40 ? 'text-amber-500' : 'text-red-500'

  const scoreBg =
    !result ? 'bg-gray-100' :
    result.match_score >= 70 ? 'bg-emerald-50' :
    result.match_score >= 40 ? 'bg-amber-50' : 'bg-red-50'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to={`/jobs/${jobId}`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Job
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Match Analysis</h1>
        {job && <p className="text-gray-500 mt-1">{job.title} at {job.company}</p>}
      </div>

      {/* Controls */}
      <div className="card flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-48">
          <label className="label">Resume to Match</label>
          <select className="input" value={selectedResume}
            onChange={(e) => setSelectedResume(e.target.value)}>
            <option value="">Select a resume...</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.original_filename}{r.is_master ? ' (Master)' : ''}
              </option>
            ))}
          </select>
        </div>
        <button onClick={runMatch} disabled={loading || !selectedResume} className="btn-primary flex items-center gap-2">
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
          {loading ? 'Analyzing...' : 'Run Match'}
        </button>
      </div>

      {/* Score */}
      {result && (
        <div className="space-y-4">
          <div className={`card text-center ${scoreBg}`}>
            <div className={`text-6xl font-bold ${scoreColor}`}>
              {result.match_score}%
            </div>
            <div className="text-gray-600 mt-2 font-medium">Match Score</div>
            <div className="mt-1">
              {result.match_score >= 70
                ? <span className="badge bg-emerald-100 text-emerald-700">Strong Match</span>
                : result.match_score >= 40
                ? <span className="badge bg-amber-100 text-amber-700">Partial Match</span>
                : <span className="badge bg-red-100 text-red-700">Weak Match</span>}
            </div>

            {/* Score Bar */}
            <div className="mt-4 bg-white rounded-full h-3 w-full max-w-xs mx-auto overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  result.match_score >= 70 ? 'bg-emerald-500' :
                  result.match_score >= 40 ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${result.match_score}%` }}
              />
            </div>
          </div>

          {/* Summary */}
          {result.summary && (
            <div className="card">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-brand-500" />
                <h3 className="font-semibold text-gray-900">AI Summary</h3>
              </div>
              <p className="text-gray-700 text-sm leading-relaxed">{result.summary}</p>
            </div>
          )}

          {/* Skills breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <h3 className="font-semibold text-gray-900">
                  Matched Skills ({result.matched_skills?.length || 0})
                </h3>
              </div>
              {result.matched_skills?.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.matched_skills.map((s, i) => (
                    <span key={i} className="badge bg-emerald-50 text-emerald-700">{s}</span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">No matched skills found</p>
              )}
            </div>

            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-gray-900">
                  Missing Skills ({result.missing_skills?.length || 0})
                </h3>
              </div>
              {result.missing_skills?.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {result.missing_skills.map((s, i) => (
                    <span key={i} className="badge bg-amber-50 text-amber-700">{s}</span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">No missing skills — great match!</p>
              )}
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3 flex-wrap">
            <Link to={`/tailor/${jobId}?resume_id=${selectedResume}`} className="btn-primary text-sm">
              Tailor Resume for This Job
            </Link>
            <Link to={`/jobs/${jobId}`} className="btn-secondary text-sm">
              Track Application
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
