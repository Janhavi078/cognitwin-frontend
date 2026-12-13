/**
 * API SERVICE LAYER
 * -----------------
 * The UI only talks to this module. Today every method is a MOCK backed by
 * LocalStorage so the product can be demonstrated with no backend.
 *
 * To integrate the Spring Boot backend later, replace the body of each method with
 * an authenticated fetch to `${API_BASE}/...`. The public frontend must NEVER call
 * the Python AI engine directly: Spring Boot is the only gateway to it.
 * No API keys or secrets belong in frontend code.
 */
import type { Assessment, Patient, User } from '../types';
import { PATIENTS, patientsWithLatest, seedAssessments } from '../data/seed';
import { storage } from './storage';

// Set VITE_API_BASE to the Spring Boot gateway URL when it exists. It is a URL, not a secret.
export const API_BASE: string = (import.meta.env.VITE_API_BASE as string | undefined) ?? '';
export const USE_MOCK = true;

const delay = <T,>(v: T, ms = 450) => new Promise<T>((res) => setTimeout(() => res(v), ms));

interface StoredAccount extends User {
  password: string;
}

function accounts(): StoredAccount[] {
  return storage.get<StoredAccount[]>('accounts', []);
}

export const DEMO_PATIENT: User = {
  id: 'p-demo',
  name: 'Asha Verma',
  email: 'demo@cognitwin.app',
  role: 'patient',
  age: 64,
  education: 'Undergraduate degree',
  language: 'English',
  onboarded: true,
  demo: true,
};

export const DEMO_CLINICIAN: User = {
  id: 'c-demo',
  name: 'Dr. Priya Sharma',
  email: 'clinician@cognitwin.app',
  role: 'clinician',
  onboarded: true,
  demo: true,
};

export const authApi = {
  async login(email: string, password: string): Promise<User> {
    const acc = accounts().find((a) => a.email.toLowerCase() === email.toLowerCase());
    if (!acc || acc.password !== password) {
      await delay(null, 500);
      throw new Error('Incorrect email or password.');
    }
    const { password: _p, ...user } = acc;
    return delay(user);
  },
  async register(name: string, email: string, password: string, role: User['role']): Promise<User> {
    const list = accounts();
    if (list.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
      await delay(null, 400);
      throw new Error('An account with this email already exists.');
    }
    const acc: StoredAccount = {
      id: 'u-' + Math.random().toString(36).slice(2, 9),
      name,
      email,
      password,
      role,
      onboarded: role === 'clinician',
    };
    storage.set('accounts', [...list, acc]);
    const { password: _p, ...user } = acc;
    return delay(user);
  },
  async demo(role: User['role']): Promise<User> {
    return delay(role === 'clinician' ? DEMO_CLINICIAN : DEMO_PATIENT, 300);
  },
  async updateProfile(user: User): Promise<User> {
    const list = accounts();
    const idx = list.findIndex((a) => a.id === user.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...user };
      storage.set('accounts', list);
    }
    return delay(user, 250);
  },
};

function allAssessments(): Assessment[] {
  let list = storage.get<Assessment[] | null>('assessments', null);
  if (!list) {
    list = seedAssessments();
    storage.set('assessments', list);
  }
  return list;
}

export const assessmentApi = {
  async list(patientId: string): Promise<Assessment[]> {
    return delay(allAssessments().filter((a) => a.patientId === patientId), 350);
  },
  async save(a: Assessment): Promise<Assessment> {
    const list = allAssessments();
    storage.set('assessments', [...list, a]);
    return delay(a, 600);
  },
  /** Real flow: POST features to Spring Boot -> AI engine. Demo flow: local arithmetic. */
  async analyse(): Promise<never> {
    throw new Error('AI analysis is not connected in the demo build.');
  },
  async resetDemoData(): Promise<void> {
    storage.remove('assessments');
    return delay(undefined, 300);
  },
};

export const clinicianApi = {
  async patients(): Promise<Patient[]> {
    return delay(patientsWithLatest(allAssessments()), 400);
  },
  async patient(id: string): Promise<Patient | undefined> {
    return delay(patientsWithLatest(allAssessments()).find((p) => p.id === id), 300);
  },
  async assessmentsFor(id: string): Promise<Assessment[]> {
    return delay(allAssessments().filter((a) => a.patientId === id), 350);
  },
};

export { PATIENTS };
