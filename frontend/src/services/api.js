const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getState: () => request('/state'),
  startSim: () => request('/simulation/start', { method: 'POST' }),
  pauseSim: () => request('/simulation/pause', { method: 'POST' }),
  resumeSim: () => request('/simulation/resume', { method: 'POST' }),
  stopSim: () => request('/simulation/stop', { method: 'POST' }),
  resetSim: () => request('/simulation/reset', { method: 'POST' }),
  stepSim: () => request('/simulation/step', { method: 'POST' }),
  setSpeed: (speed) => request(`/simulation/speed?speed=${speed}`, { method: 'POST' }),
  updateSettings: (settings) => request('/settings', { method: 'POST', body: JSON.stringify(settings) }),
  triggerMachineEvent: (eventName) => request(`/machine/event/${eventName}`, { method: 'POST' }),
  updateMachineConditions: (payload) => request('/machine/conditions', { method: 'POST', body: JSON.stringify(payload) }),
  addTask: (task) => request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  generateRandomTasks: (count = 3) => request(`/tasks/random?count=${count}`, { method: 'POST' }),
  updateTask: (taskId, payload) => request(`/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTask: (taskId) => request(`/tasks/${taskId}`, { method: 'DELETE' }),
  compareAlgorithms: (numTasks = 12, maxTicks = 60) => request(`/analytics/compare?num_tasks=${numTasks}&max_ticks=${maxTicks}`),
  getLogs: (limit = 200, severity = 'ALL', search = '') => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (severity && severity !== 'ALL') params.set('severity', severity);
    if (search) params.set('search', search);
    return request(`/logs?${params.toString()}`);
  },
  getRuns: () => request('/history/runs'),
  exportCsvUrl: () => `${API_BASE}/logs/export/csv`,
};
