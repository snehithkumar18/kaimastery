import type { AuthResponse, User } from './types';

const API_BASE = '/api';

export const loginApi = async (email: string, password: string): Promise<AuthResponse> => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to login');
  }
  return data;
};

export const signupApi = async (payload: {
  name: string;
  email: string;
  password: string;
  fitnessGoal?: string;
  fitnessLevel?: string;
}): Promise<AuthResponse> => {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to sign up');
  }
  return data;
};

export const getMeApi = async (token: string): Promise<{ user: User }> => {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch user');
  }
  return data;
};

export const calibrateLadderApi = async (
  token: string,
  payload: { activeSkillId: string; masteredSkills: string[] }
): Promise<{ message: string; user: User }> => {
  const res = await fetch(`${API_BASE}/skills/calibrate-ladder`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to calibrate ladder');
  }
  return data;
};

export const verifyMasteryApi = async (
  token: string,
  payload: { currentSkillId: string; nextSkillId?: string }
): Promise<{ message: string; user: User }> => {
  const res = await fetch(`${API_BASE}/skills/verify-mastery`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to verify mastery');
  }
  return data;
};

export const resetDiagnosticApi = async (token: string): Promise<{ message: string; user: User }> => {
  const res = await fetch(`${API_BASE}/skills/reset-diagnostic`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to reset diagnostic');
  }
  return data;
};

export const logWorkoutApi = async (
  token: string,
  payload: {
    skillId: string;
    stageId: string;
    templateName: string;
    durationSeconds: number;
    setsCompleted: number;
    effortRating?: number;
    discomfortFlag?: boolean;
    notes?: string;
  }
): Promise<{ message: string; sessionId: number; user: User }> => {
  const res = await fetch(`${API_BASE}/workouts/log`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to log workout');
  }
  return data;
};

export const getWorkoutHistoryApi = async (token: string): Promise<{ history: any[]; stats: any }> => {
  const res = await fetch(`${API_BASE}/workouts/history`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch workout history');
  }
  return data;
};

export const checkHealthApi = async (): Promise<{ status: string; database: { type: string; path: string } }> => {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('API offline');
  return res.json();
};

export const captureLeadApi = async (payload: {
  name: string;
  email: string;
  countryCode: string;
  contactNumber: string;
  source?: string;
}): Promise<{ success: boolean; message: string; leadId?: number }> => {
  const res = await fetch(`${API_BASE}/leads/capture`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to submit details');
  }
  return data;
};
