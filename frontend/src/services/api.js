/**
 * API Service — centralised Axios configuration and endpoint functions.
 * All backend calls go through this module.
 */

import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

// ─── Response interceptor: unwrap data ───────────────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred";
    return Promise.reject(new Error(message));
  }
);

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const getDashboardStats = () => api.get("/dashboard/stats");

// ─── Candidates ───────────────────────────────────────────────────────────────
export const getCandidates = (params = {}) =>
  api.get("/candidates", { params });

export const getCandidateStats = () => api.get("/candidates/stats");

export const getCandidate = (id) => api.get(`/candidate/${id}`);

export const deleteCandidate = (id) => api.delete(`/candidate/${id}`);

export const uploadDataset = (formData) =>
  api.post("/upload-dataset", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// ─── Roles ────────────────────────────────────────────────────────────────────
export const getRoles = () => api.get("/roles");

export const getRole = (id) => api.get(`/roles/${id}`);

export const createRole = (data) => api.post("/roles", data);

export const updateRole = (id, data) => api.put(`/roles/${id}`, data);

export const deleteRole = (id) => api.delete(`/roles/${id}`);

// ─── Matching ─────────────────────────────────────────────────────────────────
export const runMatching = (roleId, weights = null) =>
  api.post("/run-matching", { role_id: roleId, ...(weights ? { weights } : {}) });

export const getMatchingResults = () => api.get("/matching-results");

export const getMatchingResult = (id) => api.get(`/matching-results/${id}`);

export default api;
