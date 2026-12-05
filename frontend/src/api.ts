import type { AuthResponse, User } from './types';

const API_BASE = '/api';

const LOCAL_STORAGE_USER_KEY = 'kai_mastery_current_user';
const LOCAL_STORAGE_HISTORY_KEY = 'kai_mastery_workout_history';

function getLocalStoredUser(): User {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback
  }

  const defaultUser: User = {
    id: 1,
    name: 'Shadow Hunter',
    email: 'hunter@kaimastery.com',
    fitness_goal: 'Calisthenics Mastery',
    fitness_level: 'Intermediate',
    streak_days: 5,
    active_skill_id: 'push_up',
    mastered_skills: JSON.stringify(['push_up']),
    diagnostic_completed: 1,
    created_at: new Date().toISOString()
  };
  localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(defaultUser));
  return defaultUser;
}

function saveLocalStoredUser(user: User): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save local user', e);
  }
}

export const loginApi = async (email: string, password: string): Promise<AuthResponse> => {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Backend offline / static deployment: proceed with client storage
  }

  // Graceful offline/demo fallback
  const user = getLocalStoredUser();
  user.email = email;
  user.name = email.split('@')[0] || 'Hunter';
  saveLocalStoredUser(user);
  return {
    message: 'Welcome back, Hunter!',
    user,
    token: 'local_hunter_token_' + Date.now()
  };
};

export const signupApi = async (payload: {
  name: string;
  email: string;
  password: string;
  fitnessGoal?: string;
  fitnessLevel?: string;
}): Promise<AuthResponse> => {
  try {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Fallback to client storage
  }

  const user = getLocalStoredUser();
  user.name = payload.name;
  user.email = payload.email;
  user.fitness_goal = payload.fitnessGoal || user.fitness_goal;
  user.fitness_level = payload.fitnessLevel || user.fitness_level;
  saveLocalStoredUser(user);
  return {
    message: 'Profile created in Kai Vault!',
    user,
    token: 'local_hunter_token_' + Date.now()
  };
};

export const getMeApi = async (token: string): Promise<{ user: User }> => {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Fallback
  }

  return { user: getLocalStoredUser() };
};

export const calibrateLadderApi = async (
  token: string,
  payload: { activeSkillId: string; masteredSkills: string[] }
): Promise<{ message: string; user: User }> => {
  try {
    const res = await fetch(`${API_BASE}/skills/calibrate-ladder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Fallback
  }

  const user = getLocalStoredUser();
  user.active_skill_id = payload.activeSkillId;
  user.mastered_skills = JSON.stringify(payload.masteredSkills);
  user.diagnostic_completed = 1;
  saveLocalStoredUser(user);
  return { message: 'Skill ladder calibrated successfully (local)', user };
};

export const verifyMasteryApi = async (
  token: string,
  payload: { currentSkillId: string; nextSkillId?: string }
): Promise<{ message: string; user: User }> => {
  try {
    const res = await fetch(`${API_BASE}/skills/verify-mastery`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Fallback
  }

  const user = getLocalStoredUser();
  let mastered: string[] = [];
  try {
    mastered = typeof user.mastered_skills === 'string'
      ? JSON.parse(user.mastered_skills)
      : (Array.isArray(user.mastered_skills) ? user.mastered_skills : []);
  } catch {
    mastered = [];
  }

  if (!mastered.includes(payload.currentSkillId)) {
    mastered.push(payload.currentSkillId);
  }
  user.mastered_skills = JSON.stringify(mastered);

  if (payload.nextSkillId) {
    user.active_skill_id = payload.nextSkillId;
  }
  saveLocalStoredUser(user);
  return { message: 'Mastery verified and next tier unlocked!', user };
};

export const resetDiagnosticApi = async (token: string): Promise<{ message: string; user: User }> => {
  try {
    const res = await fetch(`${API_BASE}/skills/reset-diagnostic`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Fallback
  }

  const user = getLocalStoredUser();
  user.diagnostic_completed = 0;
  saveLocalStoredUser(user);
  return { message: 'Diagnostic reset', user };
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
  try {
    const res = await fetch(`${API_BASE}/workouts/log`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Fallback
  }

  const user = getLocalStoredUser();
  user.streak_days = (user.streak_days || 1) + 1;
  saveLocalStoredUser(user);

  // Store in local workout history
  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY) || '[]');
    existing.unshift({
      id: Date.now(),
      created_at: new Date().toISOString(),
      skill_id: payload.skillId,
      template_name: payload.templateName,
      duration_seconds: payload.durationSeconds,
      sets_completed: payload.setsCompleted,
      effort_rating: payload.effortRating || 8,
      discomfort_flag: payload.discomfortFlag ? 1 : 0,
      notes: payload.notes || ''
    });
    localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(existing.slice(0, 50)));
  } catch (e) {
    console.error('Failed to log local history', e);
  }

  return { message: 'Workout logged successfully!', sessionId: Date.now(), user };
};

export const getWorkoutHistoryApi = async (token: string): Promise<{ history: any[]; stats: any }> => {
  try {
    const res = await fetch(`${API_BASE}/workouts/history`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fallback
  }

  try {
    const history = JSON.parse(localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY) || '[]');
    const totalSets = history.reduce((acc: number, item: any) => acc + (item.sets_completed || 0), 0);
    const totalDuration = history.reduce((acc: number, item: any) => acc + (item.duration_seconds || 0), 0);
    return {
      history,
      stats: {
        totalWorkouts: history.length,
        totalSets,
        totalMinutes: Math.round(totalDuration / 60)
      }
    };
  } catch {
    return { history: [], stats: { totalWorkouts: 0, totalSets: 0, totalMinutes: 0 } };
  }
};

export const checkHealthApi = async (): Promise<{ status: string; database: { type: string; path: string } }> => {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (res.ok) return await res.json();
  } catch {
    // Fallback
  }
  return { status: 'client_active', database: { type: 'localStorage_resilient', path: 'client_browser' } };
};

export const captureLeadApi = async (payload: {
  name: string;
  email: string;
  countryCode: string;
  contactNumber: string;
  source?: string;
}): Promise<{ success: boolean; message: string; leadId?: number }> => {
  try {
    const res = await fetch(`${API_BASE}/leads/capture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fallback
  }

  // Save to client leads backup
  try {
    const existingLeads = JSON.parse(localStorage.getItem('kai_local_leads') || '[]');
    existingLeads.push({
      ...payload,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('kai_local_leads', JSON.stringify(existingLeads));
  } catch (e) {
    console.error('Lead client backup failed', e);
  }

  return { success: true, message: 'Details received! Access granted.', leadId: Date.now() };
};

export const syncLocalLeadsApi = async (): Promise<void> => {
  try {
    const raw = localStorage.getItem('kai_local_leads');
    if (!raw) return;
    const pending: Array<{
      name: string;
      email: string;
      countryCode: string;
      contactNumber: string;
      source?: string;
      timestamp?: string;
    }> = JSON.parse(raw);
    if (!Array.isArray(pending) || pending.length === 0) return;

    const remaining: typeof pending = [];
    for (const lead of pending) {
      try {
        const res = await fetch(`${API_BASE}/leads/capture`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: lead.name,
            email: lead.email,
            countryCode: lead.countryCode || '+91',
            contactNumber: lead.contactNumber,
            source: lead.source || 'instagram',
          }),
        });
        if (!res.ok) {
          remaining.push(lead);
        }
      } catch {
        remaining.push(lead);
      }
    }

    if (remaining.length === 0) {
      localStorage.removeItem('kai_local_leads');
    } else {
      localStorage.setItem('kai_local_leads', JSON.stringify(remaining));
    }
  } catch {
    // Ignore storage parse errors
  }
};

export const clerkSyncApi = async (payload: {
  clerkId: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  clerkToken?: string;
}): Promise<AuthResponse> => {
  try {
    const res = await fetch(`${API_BASE}/auth/clerk-sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(payload.clerkToken ? { Authorization: `Bearer ${payload.clerkToken}` } : {})
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      saveLocalStoredUser(data.user);
      return data;
    }
  } catch {
    // Fallback to local session when backend is offline
  }

  const localUser: User = {
    id: Date.now(),
    email: payload.email,
    name: payload.name || 'Athlete',
    fitness_goal: 'Calisthenics Mastery',
    fitness_level: 'Beginner',
    streak_days: 1,
    created_at: new Date().toISOString(),
  };
  saveLocalStoredUser(localUser);
  return { message: 'Signed in locally via Clerk', user: localUser, token: `clerk_local_${payload.clerkId}` };
};
