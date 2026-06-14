import { useState, useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { jobService, resumeService } from '../services'
import toast from 'react-hot-toast'
import {
  FileText, Loader, ArrowLeft, Copy, CheckCheck,
  AlertTriangle, Sparkles
} from 'lucide-react'

export default function ResumeTailoringPage() {
  const { jobId } = useParams()
  const [searchParams] = useSearchParams()
  const resumeIdParam = searchParams.get('resume_id')

  const [job, setJob] = useState(null)
  const [resumes, setResumes] = useState([])
  const [selectedResume, setSelectedResume] = useState(resumeIdParam || '')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copiedField, setCopiedField] = useState(null)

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

  const runTailor = async () => {
    if (!selectedResume) { toast.error('Select a resume first'); return }
    setLoading(true)
    setResult(null)
    try {
      const data = await resumeService.tailor(selectedResume, jobId)
      setResult(data)
      toast.success('Resume tailored successfully!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Tailoring failed. Is Ollama running?')
    } finally {
      setLoading(false)
    }
  }

  const copyText = (text, field) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopiedField(null), 2000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to={`/jobs/${jobId}`} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Job
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resume Tailoring</h1>
        {job && <p className="text-gray-500 mt-1">Optimizing for: {job.title} at {job.company}</p>}
      </div>

      <div className="card bg-amber-50 border-amber-200">
        <div className="flex gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            The AI will <strong>only reword existing content</strong> — it will never invent skills,
            experience, or projects. Your integrity is preserved.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="card flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-48">
          <label className="label">Resume to Tailor</label>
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
        <button onClick={runTailor} disabled={loading || !selectedResume}
          className="btn-primary flex items-center gap-2">
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? 'Tailoring... (may take 30-60s)' : 'Tailor Resume'}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Updated Summary */}
          {result.updated_summary && (
            <ResultSection
              title="Updated Professional Summary"
              icon={<FileText className="w-4 h-4 text-brand-500" />}
              onCopy={() => copyText(result.updated_summary, 'summary')}
              copied={copiedField === 'summary'}
            >
              <p className="text-sm text-gray-700 leading-relaxed">{result.updated_summary}</p>
            </ResultSection>
          )}

          {/* Updated Skills */}
          {result.updated_skills?.length > 0 && (
            <ResultSection
              title="Optimized Skills Section"
              icon={<Sparkles className="w-4 h-4 text-brand-500" />}
              onCopy={() => copyText(result.updated_skills.join(', '), 'skills')}
              copied={copiedField === 'skills'}
            >
              <div className="flex flex-wrap gap-1.5">
                {result.updated_skills.map((s, i) => (
                  <span key={i} className="badge bg-brand-50 text-brand-700">{s}</span>
                ))}
              </div>
            </ResultSection>
          )}

          {/* Improved Bullets */}
          {result.improved_bullets?.length > 0 && (
            <ResultSection
              title="Improved Bullet Points"
              icon={<CheckCheck className="w-4 h-4 text-brand-500" />}
              onCopy={() => copyText(result.improved_bullets.join('\n'), 'bullets')}
              copied={copiedField === 'bullets'}
            >
              <ul className="space-y-2">
                {result.improved_bullets.map((b, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <span className="text-brand-500 mt-0.5 shrink-0">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </ResultSection>
          )}

          {/* Full Text */}
          {result.full_tailored_text && (
            <ResultSection
              title="Full Tailored Resume"
              icon={<FileText className="w-4 h-4 text-brand-500" />}
              onCopy={() => copyText(result.full_tailored_text, 'full')}
              copied={copiedField === 'full'}
            >
              <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                {result.full_tailored_text}
              </pre>
            </ResultSection>
          )}
        </div>
      )}
    </div>
  )
}

function ResultSection({ title, icon, children, onCopy, copied }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="font-semibold text-gray-900">{title}</h3>
        </div>
        <button onClick={onCopy}
          className="btn-secondary text-xs flex items-center gap-1.5">
          {copied ? <CheckCheck className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      {children}
    </div>
  )
}
