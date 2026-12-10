import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import {
  BLUEPRINT_LIMITS,
  clampString,
  generateSafeId,
  sanitizeId,
  validateDecisionFields,
  validateTaskFields,
} from '../lib/decisionLogic';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { INITIAL_DEMO_DECISIONS, INITIAL_DEMO_TASKS } from '../lib/seedData';
import {
  DecisionKind,
  LanguageCode,
  WorkspaceDecision,
  WorkspaceTask,
} from '../types/blast';

const LOCAL_DECISIONS_KEY = 'blast_local_decisions_v1';
const LOCAL_TASKS_KEY = 'blast_local_tasks_v1';
const LOCAL_LANG_KEY = 'blast_language_v1';

function stripUndefinedDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item));
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out;
  }
  return value;
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  return Date.now();
}

export function loadSavedLanguage(): LanguageCode {
  try {
    const raw = localStorage.getItem(LOCAL_LANG_KEY);
    if (raw === 'en' || raw === 'fr' || raw === 'ar' || raw === 'ary') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function persistSavedLanguage(lang: LanguageCode): void {
  try {
    localStorage.setItem(LOCAL_LANG_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function loadLocalDecisions(): WorkspaceDecision[] {
  try {
    const raw = localStorage.getItem(LOCAL_DECISIONS_KEY);
    if (!raw) return INITIAL_DEMO_DECISIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WorkspaceDecision[]) : INITIAL_DEMO_DECISIONS;
  } catch {
    return INITIAL_DEMO_DECISIONS;
  }
}

export function saveLocalDecisions(items: WorkspaceDecision[]): void {
  try {
    localStorage.setItem(LOCAL_DECISIONS_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

export function loadLocalTasks(): WorkspaceTask[] {
  try {
    const raw = localStorage.getItem(LOCAL_TASKS_KEY);
    if (!raw) return INITIAL_DEMO_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WorkspaceTask[]) : INITIAL_DEMO_TASKS;
  } catch {
    return INITIAL_DEMO_TASKS;
  }
}

export function saveLocalTasks(tasks: WorkspaceTask[]): void {
  try {
    localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(tasks.slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

export async function ensureUserProfile(
  user: User,
  preferredLanguage: LanguageCode
): Promise<LanguageCode> {
  const uid = sanitizeId(user.uid);
  const profilePath = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const displayName = clampString(
        user.displayName || user.email?.split('@')[0] || user.phoneNumber || 'BLAST User',
        BLUEPRINT_LIMITS.displayNameMax
      );
      const rawContact = user.email || user.phoneNumber || 'user@blast.app';
      const email = clampString(
        rawContact.length >= 3 ? rawContact : 'user@blast.app',
        BLUEPRINT_LIMITS.emailMax
      );
      await setDoc(ref, {
        uid,
        displayName: displayName || 'BLAST User',
        email,
        preferredLanguage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return preferredLanguage;
    }
    const existing = snap.data();
    const storedLang = existing?.preferredLanguage;
    if (storedLang === 'en' || storedLang === 'fr' || storedLang === 'ar' || storedLang === 'ary') {
      return storedLang;
    }
    return preferredLanguage;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function updateUserPreferredLanguage(
  uid: string,
  preferredLanguage: LanguageCode
): Promise<void> {
  const safeUid = sanitizeId(uid);
  const profilePath = `users/${safeUid}`;
  try {
    await updateDoc(doc(db, 'users', safeUid), {
      preferredLanguage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, profilePath);
  }
}

export function subscribeUserDecisions(
  uid: string,
  onData: (items: WorkspaceDecision[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/decisions`;
  const q = query(
    collection(db, 'users', safeUid, 'decisions'),
    orderBy('updatedAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records: WorkspaceDecision[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          ownerId: String(raw.ownerId || safeUid),
          kind: (raw.kind as DecisionKind) || 'chat',
          title: String(raw.title || 'Decision'),
          summary: String(raw.summary || ''),
          language: (raw.language as LanguageCode) || 'en',
          isFavorite: Boolean(raw.isFavorite),
          data: raw.data && typeof raw.data === 'object' ? (raw.data as Record<string, unknown>) : {},
          createdAtMs: timestampToMs(raw.createdAt),
          updatedAtMs: timestampToMs(raw.updatedAt),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createDecisionInFirestore(
  uid: string,
  input: {
    id?: string;
    kind: DecisionKind;
    title: string;
    summary: string;
    language: LanguageCode;
    isFavorite: boolean;
    data: Record<string, unknown>;
  }
): Promise<string> {
  const safeUid = sanitizeId(uid);
  const decisionId = input.id ? sanitizeId(input.id) : generateSafeId(input.kind);
  const payload = {
    id: decisionId,
    ownerId: safeUid,
    kind: input.kind,
    title: clampString(input.title, BLUEPRINT_LIMITS.titleMax) || 'Saved Decision',
    summary: clampString(input.summary, BLUEPRINT_LIMITS.summaryMax),
    language: input.language,
    isFavorite: Boolean(input.isFavorite),
    data: stripUndefinedDeep(input.data) as Record<string, unknown>,
  };

  const check = validateDecisionFields(payload);
  if (!check.valid) {
    throw new Error(check.errors.join(', '));
  }

  const path = `users/${safeUid}/decisions/${decisionId}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'decisions', decisionId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return decisionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleDecisionFavoriteInFirestore(
  uid: string,
  decisionId: string,
  isFavorite: boolean
): Promise<void> {
  const safeUid = sanitizeId(uid);
  const safeId = sanitizeId(decisionId);
  const path = `users/${safeUid}/decisions/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', safeUid, 'decisions', safeId), {
      isFavorite: Boolean(isFavorite),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDecisionInFirestore(uid: string, decisionId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const safeId = sanitizeId(decisionId);
  const path = `users/${safeUid}/decisions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'decisions', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserTasks(
  uid: string,
  onData: (tasks: WorkspaceTask[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/tasks`;
  const q = query(
    collection(db, 'users', safeUid, 'tasks'),
    orderBy('updatedAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: WorkspaceTask[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          ownerId: String(raw.ownerId || safeUid),
          title: String(raw.title || ''),
          notes: String(raw.notes || ''),
          priority:
            raw.priority === 'high' || raw.priority === 'low' || raw.priority === 'medium'
              ? raw.priority
              : 'medium',
          category: String(raw.category || 'Daily'),
          completed: Boolean(raw.completed),
          dueDate: String(raw.dueDate || ''),
          createdAtMs: timestampToMs(raw.createdAt),
          updatedAtMs: timestampToMs(raw.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createTaskInFirestore(
  uid: string,
  input: {
    title: string;
    notes: string;
    priority: 'low' | 'medium' | 'high';
    category: string;
    dueDate: string;
  }
): Promise<string> {
  const safeUid = sanitizeId(uid);
  const taskId = generateSafeId('task');
  const payload = {
    id: taskId,
    ownerId: safeUid,
    title: clampString(input.title, BLUEPRINT_LIMITS.titleMax) || 'Task',
    notes: clampString(input.notes, BLUEPRINT_LIMITS.notesMax),
    priority: input.priority,
    category: clampString(input.category, BLUEPRINT_LIMITS.categoryMax) || 'Daily',
    completed: false,
    dueDate: clampString(input.dueDate, BLUEPRINT_LIMITS.dueDateMax),
  };

  const check = validateTaskFields(payload);
  if (!check.valid) {
    throw new Error(check.errors.join(', '));
  }

  const path = `users/${safeUid}/tasks/${taskId}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'tasks', taskId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return taskId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleTaskCompletedInFirestore(
  uid: string,
  taskId: string,
  completed: boolean
): Promise<void> {
  const safeUid = sanitizeId(uid);
  const safeId = sanitizeId(taskId);
  const path = `users/${safeUid}/tasks/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', safeUid, 'tasks', safeId), {
      completed: Boolean(completed),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTaskInFirestore(uid: string, taskId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const safeId = sanitizeId(taskId);
  const path = `users/${safeUid}/tasks/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'tasks', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
