import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { applicationService, resumeService } from '../services'
import toast from 'react-hot-toast'
import {
  MessageSquare, Mail, ArrowLeft, Loader, Copy,
  CheckCheck, Linkedin, Send
} from 'lucide-react'

export default function RecruiterMessagePage() {
  const { applicationId } = useParams()
  const [app, setApp] = useState(null)
  const [resumes, setResumes] = useState([])
  const [selectedResume, setSelectedResume] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [copiedField, setCopiedField] = useState(null)

  useEffect(() => {
    Promise.all([applicationService.get(applicationId), resumeService.list()])
      .then(([a, r]) => {
        setApp(a)
        setResumes(r)
        const master = r.find((x) => x.is_master)
        setSelectedResume(master?.id || r[0]?.id || '')
        // If messages already generated, show them
        if (a.linkedin_message || a.initial_email || a.followup_email) {
          setResult({
            linkedin_message: a.linkedin_message,
            initial_email: a.initial_email,
            followup_email: a.followup_email,
          })
        }
      })
      .catch(() => toast.error('Failed to load application'))
  }, [applicationId])

  const generate = async () => {
    if (!selectedResume) { toast.error('Select a resume first'); return }
    setLoading(true)
    try {
      const data = await applicationService.generateOutreach(applicationId, selectedResume)
      setResult(data)
      toast.success('Messages generated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generation failed. Is Ollama running?')
    } finally {
      setLoading(false)
    }
  }

  const copyText = (text, field) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    toast.success('Copied!')
    setTimeout(() => setCopiedField(null), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/applications" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Applications
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Recruiter Outreach</h1>
        <p className="text-gray-500 mt-1">Generate personalized messages for your recruiter</p>
      </div>

      {/* Controls */}
      <div className="card space-y-4">
        {app?.recruiter_name && (
          <div className="text-sm text-gray-600">
            Generating messages for <strong>{app.recruiter_name}</strong>
            {app.recruiter_email && ` · ${app.recruiter_email}`}
          </div>
        )}
        <div>
          <label className="label">Resume to Use</label>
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
        <button onClick={generate} disabled={loading || !selectedResume}
          className="btn-primary flex items-center gap-2">
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {loading ? 'Generating...' : result ? 'Regenerate Messages' : 'Generate Messages'}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {result.linkedin_message && (
            <MessageCard
              title="LinkedIn Message"
              subtitle="300 character connection request"
              icon={<MessageSquare className="w-4 h-4 text-blue-500" />}
              content={result.linkedin_message}
              onCopy={() => copyText(result.linkedin_message, 'linkedin')}
              copied={copiedField === 'linkedin'}
              charCount={result.linkedin_message.length}
              charLimit={300}
            />
          )}
          {result.initial_email && (
            <MessageCard
              title="Initial Email"
              subtitle="First outreach email"
              icon={<Mail className="w-4 h-4 text-brand-500" />}
              content={result.initial_email}
              onCopy={() => copyText(result.initial_email, 'initial')}
              copied={copiedField === 'initial'}
            />
          )}
          {result.followup_email && (
            <MessageCard
              title="Follow-up Email"
              subtitle="Send 1 week after no response"
              icon={<Mail className="w-4 h-4 text-amber-500" />}
              content={result.followup_email}
              onCopy={() => copyText(result.followup_email, 'followup')}
              copied={copiedField === 'followup'}
            />
          )}
        </div>
      )}
    </div>
  )
}

function MessageCard({ title, subtitle, icon, content, onCopy, copied, charCount, charLimit }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="text-xs text-gray-400">{subtitle}</p>
          </div>
        </div>
        <button onClick={onCopy} className="btn-secondary text-xs flex items-center gap-1.5 shrink-0">
          {copied ? <CheckCheck className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
        {content}
      </div>
      {charCount !== undefined && (
        <p className={`text-xs mt-2 text-right ${charCount > charLimit ? 'text-red-500' : 'text-gray-400'}`}>
          {charCount}/{charLimit} characters
        </p>
      )}
    </div>
  )
}
