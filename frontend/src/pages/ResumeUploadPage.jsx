import { useState, useEffect, useCallback } from 'react'
import { resumeService } from '../services'
import toast from 'react-hot-toast'
import { Upload, FileText, Star, Loader, CheckCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'

export default function ResumeUploadPage() {
  const [resumes, setResumes] = useState([])
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [setAsMaster, setSetAsMaster] = useState(false)
  const [analyzingId, setAnalyzingId] = useState(null)
  const [expandedId, setExpandedId] = useState(null)

  const loadResumes = useCallback(async () => {
    try {
      const data = await resumeService.list()
      setResumes(data)
    } catch {
      toast.error('Failed to load resumes')
    }
  }, [])

  useEffect(() => { loadResumes() }, [loadResumes])

  const handleFile = async (file) => {
    if (!file) return
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|docx)$/i)) {
      toast.error('Only PDF and DOCX files are supported')
      return
    }
    setUploading(true)
    try {
      await resumeService.upload(file, setAsMaster)
      toast.success('Resume uploaded successfully!')
      loadResumes()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleAnalyze = async (resumeId) => {
    setAnalyzingId(resumeId)
    try {
      const updated = await resumeService.analyze(resumeId)
      setResumes((prev) => prev.map((r) => (r.id === resumeId ? updated : r)))
      toast.success('Analysis complete!')
      setExpandedId(resumeId)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed. Is Ollama running?')
    } finally {
      setAnalyzingId(null)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resume Manager</h1>
        <p className="text-gray-500 mt-1">Upload and analyze your resumes with AI</p>
      </div>

      {/* Upload Zone */}
      <div
        className={`card border-2 border-dashed transition-colors cursor-pointer text-center
          ${dragOver ? 'border-brand-500 bg-brand-50' : 'border-gray-300 hover:border-brand-400'}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && document.getElementById('resume-file').click()}
      >
        <input
          id="resume-file"
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {uploading ? (
          <div className="py-8">
            <Loader className="w-10 h-10 mx-auto mb-3 text-brand-500 animate-spin" />
            <p className="text-gray-600 font-medium">Uploading and parsing resume...</p>
          </div>
        ) : (
          <div className="py-8">
            <Upload className="w-10 h-10 mx-auto mb-3 text-gray-400" />
            <p className="font-medium text-gray-700">Drop your resume here or click to browse</p>
            <p className="text-sm text-gray-400 mt-1">PDF or DOCX · Max 10MB</p>
          </div>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input
          type="checkbox"
          checked={setAsMaster}
          onChange={(e) => setSetAsMaster(e.target.checked)}
          className="rounded border-gray-300 text-brand-600"
        />
        Set as master resume (used for AI matching & tailoring)
      </label>

      {/* Resume List */}
      {resumes.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-900">Your Resumes ({resumes.length})</h2>
          {resumes.map((resume) => (
            <ResumeCard
              key={resume.id}
              resume={resume}
              onAnalyze={() => handleAnalyze(resume.id)}
              analyzing={analyzingId === resume.id}
              expanded={expandedId === resume.id}
              onToggle={() => setExpandedId(expandedId === resume.id ? null : resume.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ResumeCard({ resume, onAnalyze, analyzing, expanded, onToggle }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <FileText className="w-8 h-8 text-brand-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-gray-900 truncate">{resume.original_filename}</span>
              {resume.is_master && (
                <span className="badge bg-amber-50 text-amber-700 gap-1">
                  <Star className="w-3 h-3" /> Master
                </span>
              )}
              <span className="badge bg-gray-100 text-gray-600 uppercase">{resume.file_type}</span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {resume.skills?.length} skills extracted · Uploaded {new Date(resume.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {resume.is_analyzed ? (
            <button onClick={onToggle} className="btn-secondary text-xs flex items-center gap-1">
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              Analysis
            </button>
          ) : (
            <button onClick={onAnalyze} disabled={analyzing} className="btn-primary text-xs flex items-center gap-1">
              {analyzing ? <Loader className="w-3 h-3 animate-spin" /> : null}
              {analyzing ? 'Analyzing...' : 'Analyze with AI'}
            </button>
          )}
        </div>
      </div>

      {/* Skills */}
      {resume.skills?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {resume.skills.slice(0, 12).map((s, i) => (
            <span key={i} className="badge bg-brand-50 text-brand-700 text-xs">{s}</span>
          ))}
          {resume.skills.length > 12 && (
            <span className="badge bg-gray-100 text-gray-500 text-xs">+{resume.skills.length - 12} more</span>
          )}
        </div>
      )}

      {/* Analysis Results */}
      {resume.is_analyzed && expanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnalysisSection
            title="Strengths"
            items={resume.strengths}
            icon={<CheckCircle className="w-4 h-4 text-emerald-500" />}
            badgeClass="bg-emerald-50 text-emerald-700"
          />
          <AnalysisSection
            title="Weaknesses"
            items={resume.weaknesses}
            icon={<AlertCircle className="w-4 h-4 text-red-400" />}
            badgeClass="bg-red-50 text-red-700"
          />
          <AnalysisSection
            title="Missing Skills"
            items={resume.missing_skills}
            icon={<AlertCircle className="w-4 h-4 text-amber-500" />}
            badgeClass="bg-amber-50 text-amber-700"
          />
          <AnalysisSection
            title="Recommended Keywords"
            items={resume.recommended_keywords}
            icon={<Star className="w-4 h-4 text-brand-500" />}
            badgeClass="bg-brand-50 text-brand-700"
          />
        </div>
      )}
    </div>
  )
}

function AnalysisSection({ title, items, icon, badgeClass }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        {icon}
        <span className="text-sm font-medium text-gray-700">{title}</span>
      </div>
      {items?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item, i) => (
            <span key={i} className={`badge text-xs ${badgeClass}`}>{item}</span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400">None identified</p>
      )}
    </div>
  )
}
