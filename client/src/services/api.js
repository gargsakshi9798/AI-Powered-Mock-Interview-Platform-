import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ─── Axios instance ───────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ─── Request interceptor — attach JWT ────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor — handle 401 ───────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login:    (data) => api.post("/auth/login",    data),
  getMe:    ()     => api.get("/auth/me"),
};

// ─── Interview (candidate) ────────────────────────────────────────────────────
// Frontend sends ONLY answer text — backend controls timer, score, difficulty
export const interviewApi = {
  start:           (data)              => api.post("/interview/start", data),
  getCurrentQuestion: (sessionId)      => api.get(`/interview/${sessionId}/current-question`),
  submitAnswer:    (sessionId, answer) => api.post(`/interview/${sessionId}/submit-answer`, { answer }),
  getScorecard:    (sessionId)         => api.get(`/interview/${sessionId}/scorecard`),
  endInterview:    (sessionId)         => api.post(`/interview/${sessionId}/end`),
};

// ─── Sessions (candidate) ─────────────────────────────────────────────────────
export const sessionApi = {
  getMySessions: () => api.get("/sessions/mine"),
};

// ─── Practice Mode ────────────────────────────────────────────────────────────
// All Gemini calls happen on backend — frontend only sends topic/difficulty/answer
export const practiceApi = {
  getQuestion: (topic, difficulty, previousQuestions = []) =>
    api.post("/practice/question", { topic, difficulty, previousQuestions }),
  evaluate: (answer, question, topic, difficulty) =>
    api.post("/practice/evaluate", { answer, question, topic, difficulty }),
  getMaterial: (topic) =>
    api.post("/practice/material", { topic }),
};

// ─── Parse (Gemini resume/JD formatter) ──────────────────────────────────────
export const parseApi = {
  parseResume: (text) =>
    api.post("/parse/resume", { text }),
  parseResumeFile: (file) => {
    const form = new FormData();
    form.append("file", file);
    return api.post("/parse/resume", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  parseJD: (text) =>
    api.post("/parse/jd", { text }),
  generateJD: (role) =>
    api.post("/parse/generate-jd", { role }),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats:      ()           => api.get("/sessions/admin/stats"),
  getAllSessions: ()           => api.get("/sessions/all"),
  deleteSession: (id)         => api.delete(`/sessions/${id}`),
  getAllUsers:    ()           => api.get("/sessions/admin/users"),
  updateUserRole:(id, role)   => api.patch(`/sessions/admin/users/${id}/role`, { role }),
  deleteUser:    (id)         => api.delete(`/sessions/admin/users/${id}`),
};
