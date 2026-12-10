import { LanguageCode } from '../types/blast';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'fr', label: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'ary', label: 'ARY', nativeName: 'الدارجة', dir: 'rtl' },
];

export function getDirection(lang: LanguageCode): 'ltr' | 'rtl' {
  return lang === 'ar' || lang === 'ary' ? 'rtl' : 'ltr';
}

export interface Translations {
  brandName: string;
  brandSubtitle: string;
  nav: {
    chat: string;
    comparison: string;
    shopping: string;
    daily: string;
    document: string;
    workspace: string;
  };
  header: {
    newDecision: string;
    signIn: string;
    signInGoogle: string;
    signOut: string;
    cloudSynced: string;
    guestMode: string;
    saveToWorkspace: string;
    saved: string;
  };
  auth: {
    modalTitle: string;
    modalSubtitle: string;
    tabEmail: string;
    tabPhone: string;
    continueWithGoogle: string;
    orDivider: string;
    emailSignInMode: string;
    emailSignUpMode: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInSubmit: string;
    signUpSubmit: string;
    forgotPassword: string;
    resetSent: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneHint: string;
    sendCode: string;
    sendingCode: string;
    codeLabel: string;
    codePlaceholder: string;
    verifyCode: string;
    verifyingCode: string;
    changePhone: string;
    verifyEmailTitle: string;
    verifyEmailDesc: string;
    resendVerification: string;
    verificationSent: string;
    refreshVerification: string;
    closeLabel: string;
    submitting: string;
  };
  transparency: {
    heading: string;
    verifiedLabel: string;
    estimatesLabel: string;
    uncertaintiesLabel: string;
    sourcesLabel: string;
    noVerified: string;
    noEstimates: string;
    noUncertainties: string;
    noSources: string;
  };
  chat: {
    title: string;
    subtitle: string;
    placeholder: string;
    attachFile: string;
    useWebSearch: string;
    send: string;
    thinking: string;
    emptyTitle: string;
    emptyDescription: string;
    starterPrompts: string[];
  };
  comparison: {
    title: string;
    subtitle: string;
    itemsLabel: string;
    itemsPlaceholder: string;
    criteriaLabel: string;
    criteriaPlaceholder: string;
    runCompare: string;
    comparing: string;
    loadSample: string;
    priceRow: string;
    bestForRow: string;
    prosTitle: string;
    consTitle: string;
    recommendationTitle: string;
    verifiedPrice: string;
    estimatedPrice: string;
  };
  shopping: {
    title: string;
    subtitle: string;
    productLabel: string;
    productPlaceholder: string;
    budgetLabel: string;
    offerPriceLabel: string;
    currencyLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    analyzeOffer: string;
    analyzing: string;
    loadSample: string;
    budgetFitTitle: string;
    alternativesTitle: string;
    verdictLabels: {
      worth_considering: string;
      fair_with_caveats: string;
      consider_alternatives: string;
      insufficient_data: string;
    };
  };
  daily: {
    title: string;
    subtitle: string;
    goalLabel: string;
    goalPlaceholder: string;
    generatePlan: string;
    generating: string;
    tasksHeading: string;
    addTaskPlaceholder: string;
    priorityLabel: string;
    categoryLabel: string;
    dueDateLabel: string;
    addTaskBtn: string;
    addSuggestedTasks: string;
    suggestionsTitle: string;
    planStepsTitle: string;
    emptyTasks: string;
  };
  document: {
    title: string;
    subtitle: string;
    uploadLabel: string;
    uploadHint: string;
    pasteLabel: string;
    pastePlaceholder: string;
    questionLabel: string;
    questionPlaceholder: string;
    analyzeDoc: string;
    analyzing: string;
    loadSample: string;
    summaryTitle: string;
    keyFactsTitle: string;
    termsTitle: string;
    actionsTitle: string;
  };
  workspace: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allKinds: string;
    favoritesOnly: string;
    emptyTitle: string;
    emptyDescription: string;
    openItem: string;
    deleteItem: string;
    favorite: string;
    unfavorite: string;
    syncBannerGuest: string;
    kindLabels: {
      chat: string;
      comparison: string;
      shopping: string;
      daily: string;
      document: string;
    };
  };
  common: {
    errorPrefix: string;
    retry: string;
    remove: string;
    priorityHigh: string;
    priorityMedium: string;
    priorityLow: string;
  };
}

const EN: Translations = {
  brandName: 'BLAST',
  brandSubtitle: 'Decision Intelligence',
  nav: {
    chat: 'AI Chat',
    comparison: 'Smart Compare',
    shopping: 'Shopping Advisor',
    daily: 'Daily Assistant',
    document: 'Document Reader',
    workspace: 'Workspace',
  },
  header: {
    newDecision: 'New Decision',
    signIn: 'Sign in',
    signInGoogle: 'Continue with Google',
    signOut: 'Sign out',
    cloudSynced: 'Cloud synced',
    guestMode: 'Local preview',
    saveToWorkspace: 'Save to Workspace',
    saved: 'Saved',
  },
  auth: {
    modalTitle: 'Sign in to BLAST',
    modalSubtitle: 'Save and sync your decisions across devices using email & password, phone SMS, or Google.',
    tabEmail: 'Email & Password',
    tabPhone: 'Phone SMS',
    continueWithGoogle: 'Continue with Google',
    orDivider: 'or use another account',
    emailSignInMode: 'Sign in',
    emailSignUpMode: 'Create account',
    nameLabel: 'Your name',
    namePlaceholder: 'e.g. Salma',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    signInSubmit: 'Sign in with Email',
    signUpSubmit: 'Create Account',
    forgotPassword: 'Forgot password?',
    resetSent: 'Password reset link sent to your email.',
    phoneLabel: 'Phone number (with country code)',
    phonePlaceholder: '+212612345678',
    phoneHint: 'Include your international country code (e.g. +212 for Morocco).',
    sendCode: 'Send SMS Code',
    sendingCode: 'Sending code...',
    codeLabel: '6-digit verification code',
    codePlaceholder: '123456',
    verifyCode: 'Verify & Sign In',
    verifyingCode: 'Verifying...',
    changePhone: 'Use a different number',
    verifyEmailTitle: 'Email verification required',
    verifyEmailDesc: 'Please click the verification link sent to your inbox, then refresh your status to enable cloud sync.',
    resendVerification: 'Resend link',
    verificationSent: 'Verification email sent.',
    refreshVerification: 'I verified my email',
    closeLabel: 'Close sign-in dialog',
    submitting: 'Signing in...',
  },
  transparency: {
    heading: 'AI Transparency & Verification',
    verifiedLabel: 'Verified Information',
    estimatesLabel: 'Estimates & Analysis',
    uncertaintiesLabel: 'Unconfirmed / Needs Check',
    sourcesLabel: 'Cited Sources',
    noVerified: 'No externally verified claims recorded for this response.',
    noEstimates: 'No speculative estimates were needed.',
    noUncertainties: 'No major unconfirmed gaps flagged.',
    noSources: 'No external web URLs cited; grounded in user input or general reference.',
  },
  chat: {
    title: 'Decision Chat',
    subtitle: 'Ask any everyday question, attach images or documents, and inspect verified facts separately from estimates.',
    placeholder: 'Ask BLAST to analyze a choice, explain a trade-off, or review an attached image/document...',
    attachFile: 'Attach image or doc',
    useWebSearch: 'Live web verification',
    send: 'Analyze',
    thinking: 'Analyzing options...',
    emptyTitle: 'Ask a real decision question',
    emptyDescription: 'Upload a product photo, contract, receipt, or ask a question in English, French, Arabic, or Moroccan Darija.',
    starterPrompts: [
      'Should I repair my 4-year-old laptop battery or upgrade to a new ultrabook under $900?',
      'Compare renting vs buying a compact car in Casablanca for a 25 km daily commute.',
      'Explain what to check before signing a freelance service retainer contract.',
    ],
  },
  comparison: {
    title: 'Smart Comparison',
    subtitle: 'Compare two to four products side by side across price, specifications, strengths, and trade-offs.',
    itemsLabel: 'Products or options to compare (comma or new line)',
    itemsPlaceholder: 'e.g. MacBook Air M3, ASUS Zenbook 14 OLED, Lenovo Yoga Slim 7',
    criteriaLabel: 'What matters most to you?',
    criteriaPlaceholder: 'e.g. Battery life, screen quality for outdoor work, value under $1,100',
    runCompare: 'Compare Options',
    comparing: 'Building comparison matrix...',
    loadSample: 'Load Sample',
    priceRow: 'Price Reference',
    bestForRow: 'Best Suited For',
    prosTitle: 'Advantages',
    consTitle: 'Disadvantages',
    recommendationTitle: 'Balanced Recommendation',
    verifiedPrice: 'Verified',
    estimatedPrice: 'Estimated',
  },
  shopping: {
    title: 'Shopping Assistant',
    subtitle: 'Evaluate whether an offer fits your budget, inspect value trade-offs, and review practical alternatives.',
    productLabel: 'Product & offer details',
    productPlaceholder: 'e.g. Sony WH-1000XM5 wireless headphones — store promo',
    budgetLabel: 'Your maximum budget',
    offerPriceLabel: 'Listed offer price',
    currencyLabel: 'Currency',
    notesLabel: 'Usage context or dealer details',
    notesPlaceholder: 'e.g. Daily commuting and calls, 1-year warranty included, refurbished vs new...',
    analyzeOffer: 'Evaluate Offer',
    analyzing: 'Checking value & alternatives...',
    loadSample: 'Load Sample',
    budgetFitTitle: 'Budget & Value Assessment',
    alternativesTitle: 'Worthwhile Alternatives',
    verdictLabels: {
      worth_considering: 'Worth Considering',
      fair_with_caveats: 'Fair With Caveats',
      consider_alternatives: 'Consider Alternatives',
      insufficient_data: 'Needs Verification',
    },
  },
  daily: {
    title: 'Daily Life Assistant',
    subtitle: 'Turn everyday problems into structured plans and organize actionable tasks in your workspace.',
    goalLabel: 'Describe your situation or goal',
    goalPlaceholder: 'e.g. Moving apartments in 2 weeks on a tight budget — help me organize utilities, packing, and paperwork.',
    generatePlan: 'Create Action Plan',
    generating: 'Drafting practical plan...',
    tasksHeading: 'Your Actionable Tasks',
    addTaskPlaceholder: 'Add a task...',
    priorityLabel: 'Priority',
    categoryLabel: 'Category',
    dueDateLabel: 'Target date',
    addTaskBtn: 'Add Task',
    addSuggestedTasks: 'Add Suggested Tasks to List',
    suggestionsTitle: 'Practical Suggestions',
    planStepsTitle: 'Step-by-Step Plan',
    emptyTasks: 'No tasks yet. Add one above or generate a plan to populate actionable steps.',
  },
  document: {
    title: 'Document Understanding',
    subtitle: 'Upload a PDF, image, or text document to extract key facts, decode complicated terms, and summarize obligations.',
    uploadLabel: 'Upload document or image',
    uploadHint: 'Supports PDF, PNG, JPG, TXT, MD, CSV (max 6 MB)',
    pasteLabel: 'Or paste document text directly',
    pastePlaceholder: 'Paste a lease clause, insurance policy, warranty terms, or invoice text...',
    questionLabel: 'Specific question (optional)',
    questionPlaceholder: 'e.g. Are there any hidden cancellation fees or auto-renewal traps?',
    analyzeDoc: 'Analyze Document',
    analyzing: 'Extracting facts & decoding terms...',
    loadSample: 'Load Sample Contract',
    summaryTitle: 'Executive Summary',
    keyFactsTitle: 'Extracted Important Information',
    termsTitle: 'Complicated Terms Explained',
    actionsTitle: 'Recommended Next Checks',
  },
  workspace: {
    title: 'Personal Workspace',
    subtitle: 'Access your saved conversations, comparisons, shopping evaluations, document summaries, and favorites.',
    searchPlaceholder: 'Search saved decisions...',
    allKinds: 'All Types',
    favoritesOnly: 'Favorites Only',
    emptyTitle: 'Your workspace is ready',
    emptyDescription: 'Save any chat, comparison, shopping analysis, or document breakdown to revisit past decisions anytime.',
    openItem: 'Open',
    deleteItem: 'Delete',
    favorite: 'Add to favorites',
    unfavorite: 'Remove from favorites',
    syncBannerGuest: 'You are in local preview mode. Sign in with Email, Phone, or Google to save and sync your decisions across devices.',
    kindLabels: {
      chat: 'AI Chat',
      comparison: 'Comparison',
      shopping: 'Shopping',
      daily: 'Daily Plan',
      document: 'Document',
    },
  },
  common: {
    errorPrefix: 'Unable to complete request:',
    retry: 'Retry',
    remove: 'Remove',
    priorityHigh: 'High',
    priorityMedium: 'Medium',
    priorityLow: 'Low',
  },
};

const FR: Translations = {
  brandName: 'BLAST',
  brandSubtitle: 'Décision Intelligente',
  nav: {
    chat: 'Chat IA',
    comparison: 'Comparateur',
    shopping: 'Guide Achat',
    daily: 'Vie Quotidienne',
    document: 'Documents',
    workspace: 'Espace Personnel',
  },
  header: {
    newDecision: 'Nouvelle Décision',
    signIn: 'Connexion',
    signInGoogle: 'Continuer avec Google',
    signOut: 'Déconnexion',
    cloudSynced: 'Synchronisé',
    guestMode: 'Aperçu local',
    saveToWorkspace: 'Enregistrer',
    saved: 'Enregistré',
  },
  auth: {
    modalTitle: 'Connexion à BLAST',
    modalSubtitle: 'Sauvegardez et synchronisez vos décisions via e-mail & mot de passe, téléphone (SMS) ou Google.',
    tabEmail: 'E-mail & Mot de passe',
    tabPhone: 'Téléphone SMS',
    continueWithGoogle: 'Continuer avec Google',
    orDivider: 'ou utiliser un autre compte',
    emailSignInMode: 'Connexion',
    emailSignUpMode: 'Créer un compte',
    nameLabel: 'Votre nom',
    namePlaceholder: 'ex. Salma',
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'vous@exemple.com',
    passwordLabel: 'Mot de passe',
    passwordPlaceholder: 'Au moins 6 caractères',
    signInSubmit: 'Se connecter par e-mail',
    signUpSubmit: 'Créer le compte',
    forgotPassword: 'Mot de passe oublié ?',
    resetSent: 'Lien de réinitialisation envoyé par e-mail.',
    phoneLabel: 'Numéro de téléphone (avec indicatif)',
    phonePlaceholder: '+212612345678',
    phoneHint: 'Incluez l’indicatif pays (ex. +212 pour le Maroc).',
    sendCode: 'Envoyer le code SMS',
    sendingCode: 'Envoi du code...',
    codeLabel: 'Code de vérification à 6 chiffres',
    codePlaceholder: '123456',
    verifyCode: 'Vérifier et se connecter',
    verifyingCode: 'Vérification...',
    changePhone: 'Changer de numéro',
    verifyEmailTitle: 'Vérification de l’e-mail requise',
    verifyEmailDesc: 'Cliquez sur le lien envoyé dans votre boîte mail, puis actualisez pour activer la synchronisation.',
    resendVerification: 'Renvoyer le lien',
    verificationSent: 'E-mail de vérification envoyé.',
    refreshVerification: 'J’ai vérifié mon e-mail',
    closeLabel: 'Fermer la fenêtre de connexion',
    submitting: 'Connexion...',
  },
  transparency: {
    heading: 'Transparence & Vérification IA',
    verifiedLabel: 'Informations vérifiées',
    estimatesLabel: 'Estimations & Analyses',
    uncertaintiesLabel: 'À confirmer',
    sourcesLabel: 'Sources citées',
    noVerified: 'Aucune donnée externe vérifiée enregistrée pour cette réponse.',
    noEstimates: 'Aucune estimation spéculative requise.',
    noUncertainties: 'Aucune incertitude majeure signalée.',
    noSources: 'Aucun lien externe cité ; basé sur vos données ou références générales.',
  },
  chat: {
    title: 'Chat Décisionnel',
    subtitle: 'Posez vos questions, joignez des images ou documents, et distinguez clairement faits vérifiés et estimations.',
    placeholder: 'Demandez à BLAST d’analyser un choix, expliquer un compromis ou lire un fichier joint...',
    attachFile: 'Joindre image ou doc',
    useWebSearch: 'Vérification web en direct',
    send: 'Analyser',
    thinking: 'Analyse en cours...',
    emptyTitle: 'Posez une question concrète',
    emptyDescription: 'Importez une photo, un contrat, un reçu ou posez votre question en français, anglais, arabe ou darija.',
    starterPrompts: [
      'Vaut-il mieux réparer la batterie de mon PC portable de 4 ans ou acheter un ultrabook sous 900 € ?',
      'Comparer la location longue durée vs l’achat d’une citadine à Casablanca.',
      'Quels points vérifier avant de signer un contrat de prestation freelance ?',
    ],
  },
  comparison: {
    title: 'Comparateur Intelligent',
    subtitle: 'Comparez de 2 à 4 produits côte à côte : prix, caractéristiques, avantages et inconvénients.',
    itemsLabel: 'Produits ou options à comparer (virgules ou lignes)',
    itemsPlaceholder: 'ex. MacBook Air M3, ASUS Zenbook 14 OLED, Lenovo Yoga Slim 7',
    criteriaLabel: 'Vos critères prioritaires',
    criteriaPlaceholder: 'ex. Autonomie, écran lumineux, meilleur rapport qualité-prix sous 11 000 MAD',
    runCompare: 'Comparer les options',
    comparing: 'Création du tableau comparatif...',
    loadSample: 'Charger un exemple',
    priceRow: 'Prix de référence',
    bestForRow: 'Idéal pour',
    prosTitle: 'Avantages',
    consTitle: 'Inconvénients',
    recommendationTitle: 'Recommandation équilibrée',
    verifiedPrice: 'Vérifié',
    estimatedPrice: 'Estimé',
  },
  shopping: {
    title: 'Assistant Shopping',
    subtitle: 'Vérifiez si une offre respecte votre budget, évaluez son intérêt réel et découvrez des alternatives.',
    productLabel: 'Produit et offre constatée',
    productPlaceholder: 'ex. Casque Sony WH-1000XM5 — promotion magasin',
    budgetLabel: 'Budget maximum',
    offerPriceLabel: 'Prix affiché de l’offre',
    currencyLabel: 'Devise',
    notesLabel: 'Contexte d’usage ou garantie',
    notesPlaceholder: 'ex. Trajets quotidiens, garantie 1 an incluse, neuf ou reconditionné...',
    analyzeOffer: 'Évaluer l’offre',
    analyzing: 'Évaluation du rapport qualité-prix...',
    loadSample: 'Charger un exemple',
    budgetFitTitle: 'Analyse budget & valeur',
    alternativesTitle: 'Alternatives pertinentes',
    verdictLabels: {
      worth_considering: 'Offre intéressante',
      fair_with_caveats: 'Correcte avec réserves',
      consider_alternatives: 'Voir les alternatives',
      insufficient_data: 'À vérifier',
    },
  },
  daily: {
    title: 'Assistant Vie Quotidienne',
    subtitle: 'Transformez un problème du quotidien en plan d’action structuré et suivez vos tâches.',
    goalLabel: 'Décrivez votre objectif ou situation',
    goalPlaceholder: 'ex. Déménagement dans 2 semaines avec budget serré : organiser contrats, cartons et démarches.',
    generatePlan: 'Créer un plan',
    generating: 'Rédaction du plan pratique...',
    tasksHeading: 'Vos tâches prioritaires',
    addTaskPlaceholder: 'Ajouter une tâche...',
    priorityLabel: 'Priorité',
    categoryLabel: 'Catégorie',
    dueDateLabel: 'Échéance',
    addTaskBtn: 'Ajouter',
    addSuggestedTasks: 'Ajouter les tâches suggérées',
    suggestionsTitle: 'Suggestions pratiques',
    planStepsTitle: 'Plan étape par étape',
    emptyTasks: 'Aucune tâche pour l’instant. Ajoutez-en une ou générez un plan ci-dessus.',
  },
  document: {
    title: 'Compréhension de Documents',
    subtitle: 'Importez un PDF, une image ou un texte pour extraire les faits clés, clarifier le jargon et résumer.',
    uploadLabel: 'Importer un document ou une image',
    uploadHint: 'PDF, PNG, JPG, TXT, MD, CSV (max 6 Mo)',
    pasteLabel: 'Ou collez le texte directement',
    pastePlaceholder: 'Collez une clause de bail, une police d’assurance, des conditions de garantie...',
    questionLabel: 'Question précise (optionnel)',
    questionPlaceholder: 'ex. Y a-t-il des frais de résiliation cachés ou une reconduction tacite ?',
    analyzeDoc: 'Analyser le document',
    analyzing: 'Extraction des faits et décodage...',
    loadSample: 'Charger un contrat exemple',
    summaryTitle: 'Résumé clair',
    keyFactsTitle: 'Informations importantes extraites',
    termsTitle: 'Termes complexes expliqués',
    actionsTitle: 'Vérifications recommandées',
  },
  workspace: {
    title: 'Espace Personnel',
    subtitle: 'Retrouvez vos conversations, comparaisons, analyses d’achat, documents et favoris enregistrés.',
    searchPlaceholder: 'Rechercher une décision...',
    allKinds: 'Tous',
    favoritesOnly: 'Favoris uniquement',
    emptyTitle: 'Votre espace est prêt',
    emptyDescription: 'Enregistrez n’importe quelle analyse, comparaison ou conversation pour la retrouver ici.',
    openItem: 'Ouvrir',
    deleteItem: 'Supprimer',
    favorite: 'Ajouter aux favoris',
    unfavorite: 'Retirer des favoris',
    syncBannerGuest: 'Mode aperçu local actif. Connectez-vous par e-mail, téléphone ou Google pour sauvegarder et synchroniser vos décisions.',
    kindLabels: {
      chat: 'Chat IA',
      comparison: 'Comparaison',
      shopping: 'Shopping',
      daily: 'Plan quotidien',
      document: 'Document',
    },
  },
  common: {
    errorPrefix: 'Impossible de finaliser la requête :',
    retry: 'Réessayer',
    remove: 'Retirer',
    priorityHigh: 'Haute',
    priorityMedium: 'Moyenne',
    priorityLow: 'Basse',
  },
};

const AR: Translations = {
  brandName: 'BLAST',
  brandSubtitle: 'ذكاء القرارات',
  nav: {
    chat: 'المحادثة الذكية',
    comparison: 'مقارنة ذكية',
    shopping: 'مساعد التسوق',
    daily: 'الحياة اليومية',
    document: 'فهم الوثائق',
    workspace: 'مساحتي الشخصية',
  },
  header: {
    newDecision: 'قرار جديد',
    signIn: 'تسجيل الدخول',
    signInGoogle: 'المتابعة عبر Google',
    signOut: 'تسجيل الخروج',
    cloudSynced: 'متزامن سحابياً',
    guestMode: 'معاينة محلية',
    saveToWorkspace: 'حفظ في المساحة',
    saved: 'تم الحفظ',
  },
  auth: {
    modalTitle: 'تسجيل الدخول إلى BLAST',
    modalSubtitle: 'احفظ قراراتك وزامنها عبر أجهزتك باستخدام البريد وكلمة المرور، أو رقم الهاتف، أو Google.',
    tabEmail: 'البريد وكلمة المرور',
    tabPhone: 'رقم الهاتف SMS',
    continueWithGoogle: 'المتابعة عبر Google',
    orDivider: 'أو استخدم حساباً آخر',
    emailSignInMode: 'تسجيل الدخول',
    emailSignUpMode: 'إنشاء حساب',
    nameLabel: 'الاسم',
    namePlaceholder: 'مثال: سلمى',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'كلمة المرور',
    passwordPlaceholder: '6 أحرف على الأقل',
    signInSubmit: 'الدخول بالبريد الإلكتروني',
    signUpSubmit: 'إنشاء الحساب',
    forgotPassword: 'نسيت كلمة المرور؟',
    resetSent: 'تم إرسال رابط استعادة كلمة المرور إلى بريدك.',
    phoneLabel: 'رقم الهاتف (مع رمز الدولة)',
    phonePlaceholder: '+212612345678',
    phoneHint: 'أدخل رمز الدولة في البداية (مثلاً +212 للمغرب).',
    sendCode: 'إرسال رمز SMS',
    sendingCode: 'جاري إرسال الرمز...',
    codeLabel: 'رمز التحقق المكون من 6 أرقام',
    codePlaceholder: '123456',
    verifyCode: 'تأكيد والدخول',
    verifyingCode: 'جاري التحقق...',
    changePhone: 'تغيير الرقم',
    verifyEmailTitle: 'مطلوب تأكيد البريد الإلكتروني',
    verifyEmailDesc: 'يرجى الضغط على رابط التأكيد المرسل إلى بريدك الإلكتروني ثم تحديث الحالة لتفعيل المزامنة.',
    resendVerification: 'إعادة إرسال الرابط',
    verificationSent: 'تم إرسال رسالة التأكيد.',
    refreshVerification: 'أكدت بريدي الآن',
    closeLabel: 'إغلاق نافذة الدخول',
    submitting: 'جاري تسجيل الدخول...',
  },
  transparency: {
    heading: 'شفافية الذكاء الاصطناعي والتحقق',
    verifiedLabel: 'معلومات موثقة',
    estimatesLabel: 'تقديرات وتحليل',
    uncertaintiesLabel: 'نقاط غير مؤكدة',
    sourcesLabel: 'المصادر المذكورة',
    noVerified: 'لا توجد معلومات خارجية موثقة مسجلة لهذا الرد.',
    noEstimates: 'لم تكن هناك حاجة لتقديرات إضافية.',
    noUncertainties: 'لا توجد ثغرات كبيرة غير مؤكدة.',
    noSources: 'لم تُذكر روابط خارجية؛ الإجابة مبنية على معطياتك والمراجع العامة.',
  },
  chat: {
    title: 'محادثة اتخاذ القرار',
    subtitle: 'اطرح أسئلتك بلغة طبيعية، وأرفق صوراً أو وثائق، وافصل بوضوح بين الحقائق الموثقة والتقديرات.',
    placeholder: 'اسأل BLAST لتحليل خيار، توضيح المزايا والعيوب، أو مراجعة صورة أو وثيقة مرفقة...',
    attachFile: 'إرفاق صورة أو وثيقة',
    useWebSearch: 'تحقق مباشر من الويب',
    send: 'تحليل',
    thinking: 'جاري تحليل الخيارات...',
    emptyTitle: 'اطرح سؤال قرار واقعي',
    emptyDescription: 'ارفع صورة منتج أو عقداً أو فاتورة، أو اكتب سؤالك بالعربية أو الدارجة أو الفرنسية أو الإنجليزية.',
    starterPrompts: [
      'هل الأفضل إصلاح بطارية حاسوبي المحمول (4 سنوات) أم شراء حاسوب جديد بأقل من 900 دولار؟',
      'قارن بين الكراء طويل الأمد وشراء سيارة اقتصادية للتنقل اليومي لمسافة 25 كلم.',
      'ما البنود التي يجب فحصها قبل توقيع عقد عمل حر مع شركة؟',
    ],
  },
  comparison: {
    title: 'المقارنة الذكية',
    subtitle: 'قارن بين منتجين إلى أربعة منتجات جنباً إلى جنب من حيث السعر والمواصفات والمزايا والعيوب.',
    itemsLabel: 'المنتجات أو الخيارات للمقارنة (بفاصلة أو سطر جديد)',
    itemsPlaceholder: 'مثال: MacBook Air M3, ASUS Zenbook 14 OLED, Lenovo Yoga Slim 7',
    criteriaLabel: 'ما الأهم بالنسبة لك؟',
    criteriaPlaceholder: 'مثال: عمر البطارية، جودة الشاشة، القيمة مقابل السعر',
    runCompare: 'بدء المقارنة',
    comparing: 'جاري إعداد جدول المقارنة...',
    loadSample: 'تجربة مثال',
    priceRow: 'السعر المرجعي',
    bestForRow: 'الأنسب لـ',
    prosTitle: 'المزايا',
    consTitle: 'العيوب',
    recommendationTitle: 'توصية متوازنة',
    verifiedPrice: 'موثق',
    estimatedPrice: 'تقديري',
  },
  shopping: {
    title: 'مساعد التسوق',
    subtitle: 'قيّم مدى ملاءمة العرض لميزانيتك، وتأكد مما إذا كان يستحق الشراء أم هناك بدائل أفضل.',
    productLabel: 'تفاصيل المنتج والعرض',
    productPlaceholder: 'مثال: سماعات Sony WH-1000XM5 — عرض تخفيض',
    budgetLabel: 'ميزانيتك القصوى',
    offerPriceLabel: 'سعر العرض الحالي',
    currencyLabel: 'العملة',
    notesLabel: 'سياق الاستخدام أو الضمان',
    notesPlaceholder: 'مثال: للاستعمال اليومي والمكالمات، مع ضمان سنة واحدة...',
    analyzeOffer: 'تقييم العرض',
    analyzing: 'جاري فحص القيمة والبدائل...',
    loadSample: 'تجربة مثال',
    budgetFitTitle: 'تقييم الميزانية والقيمة',
    alternativesTitle: 'بدائل تستحق النظر',
    verdictLabels: {
      worth_considering: 'عرض يستحق الشراء',
      fair_with_caveats: 'مقبول مع ملاحظات',
      consider_alternatives: 'فكر في البدائل',
      insufficient_data: 'يحتاج إلى تحقق',
    },
  },
  daily: {
    title: 'مساعد الحياة اليومية',
    subtitle: 'حوّل مشاكل الحياة اليومية إلى خطط عملية منظمة وتابع مهامك في مكان واحد.',
    goalLabel: 'صف مشكلتك أو هدفك',
    goalPlaceholder: 'مثال: الانتقال إلى شقة جديدة خلال أسبوعين بميزانية محدودة — ساعدني في تنظيم المهام والوثائق.',
    generatePlan: 'إنشاء خطة عمل',
    generating: 'جاري إعداد الخطة العملية...',
    tasksHeading: 'مهامك العملية',
    addTaskPlaceholder: 'أضف مهمة جديدة...',
    priorityLabel: 'الأولوية',
    categoryLabel: 'الفئة',
    dueDateLabel: 'التاريخ المستهدف',
    addTaskBtn: 'إضافة مهمة',
    addSuggestedTasks: 'إضافة المهام المقترحة لقائمتي',
    suggestionsTitle: 'اقتراحات عملية',
    planStepsTitle: 'خطة خطوة بخطوة',
    emptyTasks: 'لا توجد مهام بعد. أضف مهمة أعلاه أو أنشئ خطة عمل.',
  },
  document: {
    title: 'فهم الوثائق',
    subtitle: 'ارفع ملف PDF أو صورة أو نصاً لاستخراج المعلومات المهمة وشرح المصطلحات المعقدة وتلخيص المحتوى.',
    uploadLabel: 'رفع وثيقة أو صورة',
    uploadHint: 'يدعم PDF وPNG وJPG وTXT وMD وCSV (بحد أقصى 6 ميغابايت)',
    pasteLabel: 'أو الصق نص الوثيقة مباشرة',
    pastePlaceholder: 'الصق بنداً من عقد كراء أو تأمين أو شروط ضمان...',
    questionLabel: 'سؤال محدد (اختياري)',
    questionPlaceholder: 'مثال: هل هناك رسوم إلغاء خفية أو تجديد تلقائي؟',
    analyzeDoc: 'تحليل الوثيقة',
    analyzing: 'جاري استخراج الحقائق وشرح المصطلحات...',
    loadSample: 'تحميل عقد تجريبي',
    summaryTitle: 'الملخص التنفيذي',
    keyFactsTitle: 'المعلومات المهمة المستخرجة',
    termsTitle: 'شرح المصطلحات المعقدة',
    actionsTitle: 'فحوصات مقترحة تالية',
  },
  workspace: {
    title: 'مساحتي الشخصية',
    subtitle: 'استرجع محادثاتك ومقارناتك وتقييمات التسوق وتحليلات الوثائق والمفضلة.',
    searchPlaceholder: 'ابحث في القرارات المحفوظة...',
    allKinds: 'الكل',
    favoritesOnly: 'المفضلة فقط',
    emptyTitle: 'مساحتك الشخصية جاهزة',
    emptyDescription: 'احفظ أي محادثة أو مقارنة أو تحليل تسوق أو وثيقة للعودة إليه لاحقاً.',
    openItem: 'فتح',
    deleteItem: 'حذف',
    favorite: 'إضافة للمفضلة',
    unfavorite: 'إزالة من المفضلة',
    syncBannerGuest: 'أنت تستخدم المعاينة المحلية. سجّل الدخول بالبريد أو الهاتف أو Google لحفظ قراراتك ومزامنتها.',
    kindLabels: {
      chat: 'محادثة',
      comparison: 'مقارنة',
      shopping: 'تسوق',
      daily: 'خطة يومية',
      document: 'وثيقة',
    },
  },
  common: {
    errorPrefix: 'تعذر إكمال الطلب:',
    retry: 'إعادة المحاولة',
    remove: 'إزالة',
    priorityHigh: 'عالية',
    priorityMedium: 'متوسطة',
    priorityLow: 'منخفضة',
  },
};

const ARY: Translations = {
  brandName: 'BLAST',
  brandSubtitle: 'عقل القرارات',
  nav: {
    chat: 'الدردشة الذكية',
    comparison: 'مقارنة ذكية',
    shopping: 'مساعد الشرا',
    daily: 'تنظيم اليوم',
    document: 'فهم الوثائق',
    workspace: 'مساحتي الخاصة',
  },
  header: {
    newDecision: 'قرار جديد',
    signIn: 'دخول للحساب',
    signInGoogle: 'دخول بـ Google',
    signOut: 'خروج',
    cloudSynced: 'محفوظ فالسحابة',
    guestMode: 'تجربة محلية',
    saveToWorkspace: 'حفظ فالمساحة',
    saved: 'تم الحفظ',
  },
  auth: {
    modalTitle: 'دخل لحسابك فـ BLAST',
    modalSubtitle: 'حفظ القرارات ديالك فأي جهاز بالبريد الإلكتروني والكود، برقم التلفون (SMS)، ولا بـ Google.',
    tabEmail: 'حساب وكود',
    tabPhone: 'رقم التلفون',
    continueWithGoogle: 'كمّل بحساب Google',
    orDivider: 'ولا دخل بطريقة أخرى',
    emailSignInMode: 'دخول',
    emailSignUpMode: 'حساب جديد',
    nameLabel: 'السمية ديالك',
    namePlaceholder: 'مثال: سلمى',
    emailLabel: 'الإيميل',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'الكود (كلمة السر)',
    passwordPlaceholder: 'على الأقل 6 حروف أو أرقام',
    signInSubmit: 'دخل بالإيميل والكود',
    signUpSubmit: 'صاوب حساب جديد',
    forgotPassword: 'نسيتي الكود؟',
    resetSent: 'صيفطنا ليك رابط باش تبدّل الكود فـ الإيميل.',
    phoneLabel: 'رقم التلفون (مع رمز البلد)',
    phonePlaceholder: '+212612345678',
    phoneHint: 'دير رمز البلد فالأول بحال +212 للمغرب.',
    sendCode: 'صيفط كود SMS',
    sendingCode: 'كنصيفطو الكود...',
    codeLabel: 'الكود ديال 6 أرقام اللي جاك فـ SMS',
    codePlaceholder: '123456',
    verifyCode: 'أكّد ودخل',
    verifyingCode: 'كنتأكدو من الكود...',
    changePhone: 'بدّل رقم التلفون',
    verifyEmailTitle: 'خاصك تأكد الإيميل ديالك',
    verifyEmailDesc: 'ورّك على الرابط اللي صيفطنا ليك فـ الإيميل، ومن بعد برك على الزر باش يتفعل الحفظ فالسحابة.',
    resendVerification: 'عاود صيفط الرابط',
    verificationSent: 'تم إرسال رابط التأكيد.',
    refreshVerification: 'أكّدت الإيميل دابا',
    closeLabel: 'سد نافذة الدخول',
    submitting: 'جاري الدخول...',
  },
  transparency: {
    heading: 'الشفافية والتحقق ديال الذكاء الاصطناعي',
    verifiedLabel: 'معلومات مؤكدة وموثقة',
    estimatesLabel: 'تقديرات وتحليل',
    uncertaintiesLabel: 'حوايج خاصهم التأكيد',
    sourcesLabel: 'المصادر',
    noVerified: 'ما كايناش معطيات خارجية موثقة فهاد الجواب.',
    noEstimates: 'ما احتاجيناش نديرو تقديرات زايدة.',
    noUncertainties: 'ما كايناش نقاط غامضة كبيرة.',
    noSources: 'ما كاينينش روابط خارجية؛ التحليل مبني على المعطيات ديالك.',
  },
  chat: {
    title: 'سول BLAST قبل ما تقرر',
    subtitle: 'طرح سؤالك بالدارجة أو أي لغة، صيفط تصويرة ولا وثيقة، وفرق بوضوح بين المعلومة الصحيحة والتقدير.',
    placeholder: 'كتب سؤالك هنا ولا صيفط تصويرة ديال منتج ولا عقد باش نشرحوه ليك...',
    attachFile: 'زيد تصويرة أو ملف',
    useWebSearch: 'تأكد من الويب مباشرة',
    send: 'حلّل دابا',
    thinking: 'كنفكرو ونقارنو المعطيات...',
    emptyTitle: 'بدا بسؤال واقعي من حياتك اليومية',
    emptyDescription: 'صيفط تصويرة، فاتورة، كونطرا، ولا سول بالدارجة المغربية أو العربية أو الفرنسية أو الإنجليزية.',
    starterPrompts: [
      'واش الأحسن نبدل الباتري ديال البيسي القديم ولا نشري واحد جديد قل من 8000 درهم؟',
      'قارن ليا بين الكرا طويل الأمد وشرا طوموبيل اقتصادية فالدار البيضاء لـ 25 كلم فالنهار.',
      'شنو الحوايج اللي خاصني نرد ليهم البال قبل ما نسيني كونطرا ديال الفريلانس؟',
    ],
  },
  comparison: {
    title: 'المقارنة الذكية',
    subtitle: 'قارن بين 2 حتى لـ 4 ديال المنتجات وجه لوجه: الثمن، المواصفات، الإيجابيات والسلبيات.',
    itemsLabel: 'المنتجات أو الاختيارات اللي بغيتي تقارن (فرق بيناتهم بفاصلة أو سطر)',
    itemsPlaceholder: 'مثال: MacBook Air M3, ASUS Zenbook 14 OLED, Lenovo Yoga Slim 7',
    criteriaLabel: 'شنو اللي مهم عندك بزاف؟',
    criteriaPlaceholder: 'مثال: الشارج يشد مزيان، الشاشة واضحة، والثمن مناسب قل من 11000 درهم',
    runCompare: 'قارن الاختيارات',
    comparing: 'كنقادو جدول المقارنة...',
    loadSample: 'جرّب مثال',
    priceRow: 'الثمن التقريبي/المرجعي',
    bestForRow: 'كيصلح مزيان لـ',
    prosTitle: 'الإيجابيات',
    consTitle: 'السلبيات',
    recommendationTitle: 'النصيحة المتوازنة',
    verifiedPrice: 'موثق',
    estimatedPrice: 'تقديري',
  },
  shopping: {
    title: 'مساعد الشرا والتسوق',
    subtitle: 'عرف واش الهمزة كتستاهل على حساب الميزانية ديالك، وشوف البدائل اللي حسن ليك.',
    productLabel: 'سمية المنتج وتفاصيل العرض',
    productPlaceholder: 'مثال: كاسك Sony WH-1000XM5 — برومو فالمحل',
    budgetLabel: 'أقصى ميزانية عندك',
    offerPriceLabel: 'الثمن ديال هاد العرض',
    currencyLabel: 'العملة',
    notesLabel: 'كيفاش غتستعملو وتفاصيل الضمان',
    notesPlaceholder: 'مثال: للاستعمال اليومي والخدمة، كاين الضمان ديال عام...',
    analyzeOffer: 'قيّم هاد العرض',
    analyzing: 'كنشوفو واش العرض كيستاهل والبدائل...',
    loadSample: 'جرّب مثال',
    budgetFitTitle: 'تحليل الميزانية والقيمة',
    alternativesTitle: 'بدائل مزيانة تقدر تشوفها',
    verdictLabels: {
      worth_considering: 'همزة مزيانة كتستاهل',
      fair_with_caveats: 'مزيان ولكن رد البال',
      consider_alternatives: 'شوف البدائل حسن',
      insufficient_data: 'خاصو تأكيد أكثر',
    },
  },
  daily: {
    title: 'مساعد الحياة اليومية',
    subtitle: 'نظّم المشاكل والأهداف اليومية ديالك وحوّلها لخطة عملية ومهام واضحة.',
    goalLabel: 'عاود لينا شنو المشكل أو الهدف ديالك',
    goalPlaceholder: 'مثال: غنرحل لدار جديدة من بعد سيمانتين بميزانية محدودة — عاوني ننظم الوراق والرحيل.',
    generatePlan: 'صاوب ليا خطة عمل',
    generating: 'كنوجدوا خطة عملية...',
    tasksHeading: 'المهام ديالك',
    addTaskPlaceholder: 'زيد مهمة جديدة...',
    priorityLabel: 'الأولوية',
    categoryLabel: 'النوع',
    dueDateLabel: 'الوقت',
    addTaskBtn: 'زيد المهمة',
    addSuggestedTasks: 'زيد المهام المقترحة للقائمة ديالي',
    suggestionsTitle: 'اقتراحات عملية',
    planStepsTitle: 'الخطة خطوة بخطوة',
    emptyTasks: 'ما كاين حتى مهمة دابا. زيد وحدة الفوق ولا صاوب خطة عمل.',
  },
  document: {
    title: 'فهم الوثائق والكونطرات',
    subtitle: 'صيفط PDF، تصويرة، ولا نص باش نجبدو المعلومات المهمة ونشرحو المصطلحات الصعيبة بالدارجة.',
    uploadLabel: 'حمل وثيقة أو تصويرة',
    uploadHint: 'كيقبل PDF, PNG, JPG, TXT, MD, CSV (حد أقصى 6 ميغا)',
    pasteLabel: 'ولا كولي النص نيشان هنا',
    pastePlaceholder: 'حط بند من كونطرا ديال الكرا أو التأمين أو الضمان...',
    questionLabel: 'عندك شي سؤال محدد؟ (اختياري)',
    questionPlaceholder: 'مثال: واش كاينين شي مصاريف مخبية ديال الفسخ أو التجديد التلقائي؟',
    analyzeDoc: 'فسّر الوثيقة',
    analyzing: 'كنقراو الوثيقة ونبسطو المصطلحات...',
    loadSample: 'جرّب كونطرا مثال',
    summaryTitle: 'الخلاصة بالواضح',
    keyFactsTitle: 'أهم المعلومات اللي فـ الوثيقة',
    termsTitle: 'شرح الكلمات الصعيبة',
    actionsTitle: 'حوايج خاصك تأكد منهم',
  },
  workspace: {
    title: 'مساحتي الخاصة',
    subtitle: 'رجع للمحادثات والمقارنات ونصائح الشرا والوثائق والمفضلة اللي سجلتي قبل.',
    searchPlaceholder: 'قلب فالقرارات المحفوظة...',
    allKinds: 'الكل',
    favoritesOnly: 'المفضلة فقط',
    emptyTitle: 'المساحة ديالك واجدة',
    emptyDescription: 'سجّل أي مقارنة، محادثة، تقييم شرا، ولا شرح وثيقة باش ترجع ليه وقتما بغيتي.',
    openItem: 'حلّ',
    deleteItem: 'مسح',
    favorite: 'زيد للمفضلة',
    unfavorite: 'حيد من المفضلة',
    syncBannerGuest: 'نتا دابا فالتجربة المحلية. دخل بالإيميل والكود، التلفون، ولا Google باش تحفظ القرارات ديالك فأي جهاز.',
    kindLabels: {
      chat: 'دردشة',
      comparison: 'مقارنة',
      shopping: 'تسوق',
      daily: 'خطة يومية',
      document: 'وثيقة',
    },
  },
  common: {
    errorPrefix: 'وقع مشكل فـ الطلب:',
    retry: 'عاود جرّب',
    remove: 'حيد',
    priorityHigh: 'مهمة بزاف',
    priorityMedium: 'متوسطة',
    priorityLow: 'عادية',
  },
};

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: EN,
  fr: FR,
  ar: AR,
  ary: ARY,
};
