import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ConfirmationResult,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { generateSafeId } from '../lib/decisionLogic';
import { auth, googleProvider } from '../lib/firebase';
import { getDirection, TRANSLATIONS, Translations } from '../lib/i18n';
import {
  createDecisionInFirestore,
  createTaskInFirestore,
  deleteDecisionInFirestore,
  deleteTaskInFirestore,
  ensureUserProfile,
  loadLocalDecisions,
  loadLocalTasks,
  loadSavedLanguage,
  persistSavedLanguage,
  saveLocalDecisions,
  saveLocalTasks,
  subscribeUserDecisions,
  subscribeUserTasks,
  toggleDecisionFavoriteInFirestore,
  toggleTaskCompletedInFirestore,
  updateUserPreferredLanguage,
} from '../services/workspaceService';
import {
  DecisionKind,
  DecisionMode,
  LanguageCode,
  SuggestedTaskInput,
  WorkspaceDecision,
  WorkspaceTask,
} from '../types/blast';

function isEmailPasswordVerificationPending(targetUser: User | null): boolean {
  if (!targetUser) return false;
  if (targetUser.emailVerified) return false;
  if (targetUser.phoneNumber) return false;
  return targetUser.providerData.some((p) => p.providerId === 'password');
}

function formatFirebaseAuthError(err: unknown, lang: LanguageCode): string {
  const raw = err instanceof Error ? err.message : String(err);
  const codeMatch = raw.match(/\((auth\/[a-z0-9-]+)\)/i);
  const code = codeMatch ? codeMatch[1].toLowerCase() : '';

  if (code === 'auth/operation-not-allowed') {
    if (lang === 'ary') {
      return 'هاد طريقة الدخول مازال ما مفعّلاش فـ Firebase Console. فعّلها فـ Authentication > Sign-in method وعاود جرّب.';
    }
    if (lang === 'ar') {
      return 'طريقة تسجيل الدخول هذه غير مفعّلة حالياً في Firebase Console. يُرجى تفعيلها من Authentication > Sign-in method.';
    }
    if (lang === 'fr') {
      return 'Ce mode de connexion n’est pas encore activé dans la console Firebase (Authentication > Sign-in method).';
    }
    return 'This sign-in method is not enabled yet in Firebase Console (Authentication > Sign-in method).';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    if (lang === 'ary') return 'الإيميل أو الكود ما صحيحش. تأكد منهم وعاود جرّب.';
    if (lang === 'ar') return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    if (lang === 'fr') return 'E-mail ou mot de passe incorrect.';
    return 'Invalid email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    if (lang === 'ary') return 'هاد الإيميل مسجّل من قبل. جرّب الدخول بلاصة حساب جديد.';
    if (lang === 'ar') return 'هذا البريد الإلكتروني مستخدم بالفعل. جرّب تسجيل الدخول.';
    if (lang === 'fr') return 'Cet e-mail est déjà utilisé. Essayez de vous connecter.';
    return 'This email is already registered. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    if (lang === 'ary') return 'الكود ضعيف بزاف. دير على الأقل 6 حروف أو أرقام.';
    if (lang === 'ar') return 'كلمة المرور ضعيفة جداً. يجب أن تكون 6 أحرف على الأقل.';
    if (lang === 'fr') return 'Mot de passe trop faible (6 caractères minimum).';
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/invalid-phone-number') {
    if (lang === 'ary') return 'رقم التلفون ما صحيحش. كتبو مع رمز البلد بحال +212612345678.';
    if (lang === 'ar') return 'رقم الهاتف غير صالح. أدخله بالصيغة الدولية مثل ‎+212612345678.';
    if (lang === 'fr') return 'Numéro de téléphone invalide. Utilisez le format international (ex. +212612345678).';
    return 'Invalid phone number. Use international format (e.g. +212612345678).';
  }
  if (code === 'auth/invalid-verification-code' || code === 'auth/code-expired') {
    if (lang === 'ary') return 'كود SMS غلط ولا سالات مدّتو. عاود طلب كود جديد.';
    if (lang === 'ar') return 'رمز التحقق غير صحيح أو منتهي الصلاحية.';
    if (lang === 'fr') return 'Code de vérification invalide ou expiré.';
    return 'Invalid or expired SMS verification code.';
  }
  if (code === 'auth/too-many-requests') {
    if (lang === 'ary') return 'بزاف ديال المحاولات دابا. تسنّا شوية وعاود جرّب.';
    if (lang === 'ar') return 'تم إجراء محاولات كثيرة. يُرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
    if (lang === 'fr') return 'Trop de tentatives. Veuillez patienter un instant avant de réessayer.';
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/popup-closed-by-user') {
    if (lang === 'ary') return 'تسدّات نافذة Google قبل ما تكمل الدخول.';
    if (lang === 'ar') return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.';
    if (lang === 'fr') return 'La fenêtre de connexion a été fermée avant la fin.';
    return 'Sign-in window was closed before completing.';
  }
  return raw;
}

interface WorkspaceContextValue {
  user: User | null;
  authReady: boolean;
  authError: string | null;
  authModalOpen: boolean;
  requiresEmailVerification: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendPhoneOtp: (phoneNumber: string, recaptchaVerifier: RecaptchaVerifier) => Promise<ConfirmationResult>;
  confirmPhoneOtp: (confirmation: ConfirmationResult, code: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: Translations;
  dir: 'ltr' | 'rtl';
  activeMode: DecisionMode;
  setActiveMode: (mode: DecisionMode) => void;
  decisions: WorkspaceDecision[];
  tasks: WorkspaceTask[];
  workspaceError: string | null;
  saveDecision: (input: {
    kind: DecisionKind;
    title: string;
    summary: string;
    isFavorite?: boolean;
    data: Record<string, unknown>;
  }) => Promise<string>;
  toggleFavorite: (decisionId: string, nextValue: boolean) => Promise<void>;
  deleteDecision: (decisionId: string) => Promise<void>;
  addTask: (input: SuggestedTaskInput) => Promise<void>;
  toggleTask: (taskId: string, nextCompleted: boolean) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  openedDecision: WorkspaceDecision | null;
  setOpenedDecision: (decision: WorkspaceDecision | null) => void;
  chatSessionKey: number;
  startNewDecision: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [language, setLanguageState] = useState<LanguageCode>(() => loadSavedLanguage());
  const [activeMode, setActiveMode] = useState<DecisionMode>('chat');
  const [decisions, setDecisions] = useState<WorkspaceDecision[]>(() => loadLocalDecisions());
  const [tasks, setTasks] = useState<WorkspaceTask[]>(() => loadLocalTasks());
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [openedDecision, setOpenedDecision] = useState<WorkspaceDecision | null>(null);
  const [chatSessionKey, setChatSessionKey] = useState(0);
  const [profileReadyUid, setProfileReadyUid] = useState<string | null>(null);

  const requiresEmailVerification = isEmailPasswordVerificationPending(user);
  const canUseCloudSync = Boolean(user && !requiresEmailVerification && profileReadyUid === user.uid);

  const startNewDecision = useCallback(() => {
    setOpenedDecision(null);
    setActiveMode('chat');
    setChatSessionKey((prev) => prev + 1);
  }, []);

  const openAuthModal = useCallback(() => {
    setAuthError(null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthError(null);
    setAuthModalOpen(false);
  }, []);

  const dir = getDirection(language);

  useEffect(() => {
    document.documentElement.lang = language === 'ary' ? 'ar-MA' : language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  const hydrateUserProfile = useCallback(
    async (targetUser: User, currentLang: LanguageCode) => {
      if (isEmailPasswordVerificationPending(targetUser)) {
        setProfileReadyUid(null);
        return;
      }
      const syncedLang = await ensureUserProfile(targetUser, currentLang);
      setLanguageState(syncedLang);
      persistSavedLanguage(syncedLang);
      setProfileReadyUid(targetUser.uid);
    },
    []
  );

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);
      setAuthError(null);
      if (nextUser) {
        if (isEmailPasswordVerificationPending(nextUser)) {
          setProfileReadyUid(null);
          return;
        }
        try {
          await hydrateUserProfile(nextUser, language);
        } catch (err) {
          if (!active) return;
          setWorkspaceError(err instanceof Error ? err.message : String(err));
        }
      } else {
        setProfileReadyUid(null);
        setDecisions(loadLocalDecisions());
        setTasks(loadLocalTasks());
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateUserProfile]);

  useEffect(() => {
    if (!authReady || !user || !canUseCloudSync) return;
    setWorkspaceError(null);
    const unsubDecisions = subscribeUserDecisions(
      user.uid,
      (items) => setDecisions(items),
      (err) => setWorkspaceError(err.message)
    );
    const unsubTasks = subscribeUserTasks(
      user.uid,
      (items) => setTasks(items),
      (err) => setWorkspaceError(err.message)
    );
    return () => {
      unsubDecisions();
      unsubTasks();
    };
  }, [authReady, user, canUseCloudSync]);

  const setLanguage = useCallback(
    (nextLang: LanguageCode) => {
      setLanguageState(nextLang);
      persistSavedLanguage(nextLang);
      if (user && canUseCloudSync) {
        void updateUserPreferredLanguage(user.uid, nextLang).catch((err) => {
          setWorkspaceError(err instanceof Error ? err.message : String(err));
        });
      }
    },
    [user, canUseCloudSync]
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
    } catch (err) {
      const msg = formatFirebaseAuthError(err, language);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, [language]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      try {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setAuthModalOpen(false);
      } catch (err) {
        const msg = formatFirebaseAuthError(err, language);
        setAuthError(msg);
        throw new Error(msg);
      }
    },
    [language]
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const trimmedName = name.trim();
        if (trimmedName) {
          await updateProfile(cred.user, { displayName: trimmedName.slice(0, 120) });
        }
        await sendEmailVerification(cred.user);
        setUser({ ...cred.user } as User);
        setAuthModalOpen(false);
      } catch (err) {
        const msg = formatFirebaseAuthError(err, language);
        setAuthError(msg);
        throw new Error(msg);
      }
    },
    [language]
  );

  const sendPasswordReset = useCallback(
    async (email: string) => {
      setAuthError(null);
      try {
        await sendPasswordResetEmail(auth, email.trim());
      } catch (err) {
        const msg = formatFirebaseAuthError(err, language);
        setAuthError(msg);
        throw new Error(msg);
      }
    },
    [language]
  );

  const sendPhoneOtp = useCallback(
    async (phoneNumber: string, recaptchaVerifier: RecaptchaVerifier): Promise<ConfirmationResult> => {
      setAuthError(null);
      try {
        return await signInWithPhoneNumber(auth, phoneNumber.trim(), recaptchaVerifier);
      } catch (err) {
        const msg = formatFirebaseAuthError(err, language);
        setAuthError(msg);
        throw new Error(msg);
      }
    },
    [language]
  );

  const confirmPhoneOtp = useCallback(
    async (confirmation: ConfirmationResult, code: string) => {
      setAuthError(null);
      try {
        await confirmation.confirm(code.trim());
        setAuthModalOpen(false);
      } catch (err) {
        const msg = formatFirebaseAuthError(err, language);
        setAuthError(msg);
        throw new Error(msg);
      }
    },
    [language]
  );

  const resendVerificationEmail = useCallback(async () => {
    setAuthError(null);
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      const msg = formatFirebaseAuthError(err, language);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, [language]);

  const refreshAuthUser = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    setUser(refreshed ? ({ ...refreshed } as User) : null);
    if (refreshed && refreshed.emailVerified) {
      await hydrateUserProfile(refreshed, language);
      return true;
    }
    return false;
  }, [hydrateUserProfile, language]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setWorkspaceError(null);
    setProfileReadyUid(null);
    await signOut(auth);
  }, []);

  const saveDecision = useCallback(
    async (input: {
      kind: DecisionKind;
      title: string;
      summary: string;
      isFavorite?: boolean;
      data: Record<string, unknown>;
    }): Promise<string> => {
      if (user && !requiresEmailVerification) {
        return createDecisionInFirestore(user.uid, {
          ...input,
          language,
          isFavorite: Boolean(input.isFavorite),
        });
      }
      const id = generateSafeId(input.kind);
      const now = Date.now();
      const record: WorkspaceDecision = {
        id,
        ownerId: 'guest',
        kind: input.kind,
        title: input.title.slice(0, 200),
        summary: input.summary.slice(0, 2000),
        language,
        isFavorite: Boolean(input.isFavorite),
        data: input.data,
        createdAtMs: now,
        updatedAtMs: now,
      };
      setDecisions((prev) => {
        const next = [record, ...prev];
        saveLocalDecisions(next);
        return next;
      });
      return id;
    },
    [user, requiresEmailVerification, language]
  );

  const toggleFavorite = useCallback(
    async (decisionId: string, nextValue: boolean) => {
      if (user && !requiresEmailVerification) {
        await toggleDecisionFavoriteInFirestore(user.uid, decisionId, nextValue);
        return;
      }
      setDecisions((prev) => {
        const next = prev.map((d) =>
          d.id === decisionId ? { ...d, isFavorite: nextValue, updatedAtMs: Date.now() } : d
        );
        saveLocalDecisions(next);
        return next;
      });
    },
    [user, requiresEmailVerification]
  );

  const deleteDecision = useCallback(
    async (decisionId: string) => {
      if (user && !requiresEmailVerification) {
        await deleteDecisionInFirestore(user.uid, decisionId);
        return;
      }
      setDecisions((prev) => {
        const next = prev.filter((d) => d.id !== decisionId);
        saveLocalDecisions(next);
        return next;
      });
    },
    [user, requiresEmailVerification]
  );

  const addTask = useCallback(
    async (input: SuggestedTaskInput) => {
      if (user && !requiresEmailVerification) {
        await createTaskInFirestore(user.uid, input);
        return;
      }
      const now = Date.now();
      const task: WorkspaceTask = {
        id: generateSafeId('task'),
        ownerId: 'guest',
        title: input.title.slice(0, 200),
        notes: input.notes.slice(0, 1000),
        priority: input.priority,
        category: input.category.slice(0, 60) || 'Daily',
        completed: false,
        dueDate: input.dueDate.slice(0, 40),
        createdAtMs: now,
        updatedAtMs: now,
      };
      setTasks((prev) => {
        const next = [task, ...prev];
        saveLocalTasks(next);
        return next;
      });
    },
    [user, requiresEmailVerification]
  );

  const toggleTask = useCallback(
    async (taskId: string, nextCompleted: boolean) => {
      if (user && !requiresEmailVerification) {
        await toggleTaskCompletedInFirestore(user.uid, taskId, nextCompleted);
        return;
      }
      setTasks((prev) => {
        const next = prev.map((item) =>
          item.id === taskId ? { ...item, completed: nextCompleted, updatedAtMs: Date.now() } : item
        );
        saveLocalTasks(next);
        return next;
      });
    },
    [user, requiresEmailVerification]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      if (user && !requiresEmailVerification) {
        await deleteTaskInFirestore(user.uid, taskId);
        return;
      }
      setTasks((prev) => {
        const next = prev.filter((item) => item.id !== taskId);
        saveLocalTasks(next);
        return next;
      });
    },
    [user, requiresEmailVerification]
  );

  return (
    <WorkspaceContext.Provider
      value={{
        user,
        authReady,
        authError,
        authModalOpen,
        requiresEmailVerification,
        openAuthModal,
        closeAuthModal,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        sendPhoneOtp,
        confirmPhoneOtp,
        resendVerificationEmail,
        refreshAuthUser,
        signOutUser,
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        dir,
        activeMode,
        setActiveMode,
        decisions,
        tasks,
        workspaceError,
        saveDecision,
        toggleFavorite,
        deleteDecision,
        addTask,
        toggleTask,
        deleteTask,
        openedDecision,
        setOpenedDecision,
        chatSessionKey,
        startNewDecision,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return ctx;
}
