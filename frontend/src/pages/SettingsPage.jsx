import { useState, useEffect } from 'react'
import { healthService } from '../services'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  Server, Brain, CheckCircle, XCircle, RefreshCw, Loader
} from 'lucide-react'

export default function SettingsPage() {
  const { user } = useAuth()
  const [ollamaStatus, setOllamaStatus] = useState(null)
  const [checking, setChecking] = useState(false)

  const checkOllama = async () => {
    setChecking(true)
    try {
      const data = await healthService.ollamaCheck()
      setOllamaStatus(data)
    } catch {
      setOllamaStatus({ ollama_running: false, available_models: [] })
      toast.error('Cannot reach Ollama. Make sure it is running.')
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => { checkOllama() }, [])

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">System configuration and status</p>
      </div>

      {/* Account Info */}
      <div className="card space-y-3">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <Server className="w-4 h-4" /> Account
        </h2>
        <InfoRow label="Email" value={user?.email} />
        <InfoRow label="User ID" value={user?.id} mono />
        <InfoRow label="Account Status" value={user?.is_active ? 'Active' : 'Inactive'} />
      </div>

      {/* Ollama Status */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Brain className="w-4 h-4" /> Ollama AI Status
          </h2>
          <button onClick={checkOllama} disabled={checking}
            className="btn-secondary text-xs flex items-center gap-1.5">
            {checking ? <Loader className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
            Refresh
          </button>
        </div>

        {ollamaStatus && (
          <>
            <div className="flex items-center gap-2">
              {ollamaStatus.ollama_running
                ? <CheckCircle className="w-5 h-5 text-emerald-500" />
                : <XCircle className="w-5 h-5 text-red-400" />}
              <span className={`font-medium ${ollamaStatus.ollama_running ? 'text-emerald-700' : 'text-red-600'}`}>
                Ollama is {ollamaStatus.ollama_running ? 'running' : 'not running'}
              </span>
            </div>

            <InfoRow label="Default Model" value={ollamaStatus.default_model} mono />

            {ollamaStatus.available_models?.length > 0 ? (
              <div>
                <p className="label">Available Models</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {ollamaStatus.available_models.map((m, i) => (
                    <span key={i} className="badge bg-gray-100 text-gray-700 font-mono text-xs">{m}</span>
                  ))}
                </div>
              </div>
            ) : (
              !ollamaStatus.ollama_running && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                  <p className="font-medium mb-1">Ollama is not running</p>
                  <p>AI features will not work. Start Ollama and pull a model:</p>
                  <pre className="mt-2 bg-red-100 rounded p-2 text-xs font-mono">
                    ollama serve{'\n'}ollama pull qwen3
                  </pre>
                </div>
              )
            )}
          </>
        )}
      </div>

      {/* Tech Stack */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Tech Stack</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            ['Frontend', 'React 18 + Vite + Tailwind CSS'],
            ['Backend', 'FastAPI + Python 3.12'],
            ['Database', 'PostgreSQL + pgvector'],
            ['AI Engine', 'Ollama (local LLM)'],
            ['ORM', 'SQLAlchemy 2.0'],
            ['Scheduler', 'APScheduler'],
            ['Auth', 'JWT (HS256)'],
            ['Resume Parsing', 'PyMuPDF'],
          ].map(([k, v]) => (
            <div key={k}>
              <span className="text-gray-400 text-xs">{k}</span>
              <p className="text-gray-800 font-medium text-xs">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`text-sm text-gray-900 ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  )
}
