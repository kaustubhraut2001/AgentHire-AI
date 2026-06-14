import api from './api'

export const authService = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then((r) => r.data),

  register: (email, password, full_name) =>
    api.post('/auth/register', { email, password, full_name }).then((r) => r.data),

  getMe: () => api.get('/auth/me').then((r) => r.data),

  updateProfile: (data) => api.put('/auth/me', data).then((r) => r.data),
}

export const resumeService = {
  upload: (file, setAsMaster = false) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/resume/upload?set_as_master=${setAsMaster}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },

  list: () => api.get('/resume/').then((r) => r.data),

  get: (id) => api.get(`/resume/${id}`).then((r) => r.data),

  analyze: (id) => api.post(`/resume/${id}/analyze`).then((r) => r.data),

  tailor: (resumeId, jobId) =>
    api.post(`/resume/${resumeId}/tailor?job_id=${jobId}`).then((r) => r.data),
}

export const jobService = {
  search: (params) => api.get('/jobs/', { params }).then((r) => r.data),

  get: (id) => api.get(`/jobs/${id}`).then((r) => r.data),

  fetch: (query, location) =>
    api.post('/jobs/fetch', null, { params: { query, location } }).then((r) => r.data),

  match: (jobId, resumeId) =>
    api.post(`/jobs/${jobId}/match`, null, { params: { resume_id: resumeId } }).then((r) => r.data),
}

export const applicationService = {
  create: (data) => api.post('/applications/', data).then((r) => r.data),

  list: (page = 1) => api.get('/applications/', { params: { page } }).then((r) => r.data),

  get: (id) => api.get(`/applications/${id}`).then((r) => r.data),

  update: (id, data) => api.put(`/applications/${id}`, data).then((r) => r.data),

  delete: (id) => api.delete(`/applications/${id}`),

  dashboard: () => api.get('/applications/dashboard').then((r) => r.data),

  generateOutreach: (applicationId, resumeId) =>
    api.post(`/applications/${applicationId}/outreach`, null, {
      params: { resume_id: resumeId },
    }).then((r) => r.data),
}

export const healthService = {
  check: () => api.get('/health/').then((r) => r.data),
  ollamaCheck: () => api.get('/health/ollama').then((r) => r.data),
}
