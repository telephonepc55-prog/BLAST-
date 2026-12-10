import {
  ComparisonResult,
  DocumentAnalysisResult,
  ShoppingResult,
  WorkspaceDecision,
  WorkspaceTask,
} from '../types/blast';

export const SAMPLE_COMPARISON: ComparisonResult = {
  title: 'MacBook Air M3 (13") vs ASUS Zenbook 14 OLED vs Lenovo Yoga Slim 7',
  summary:
    'Comparing three portable 13–14 inch laptops for daily productivity, battery longevity, and screen clarity.',
  specKeys: ['Processor', 'Display', 'Battery Life (Rated)', 'Weight', 'Base RAM / SSD'],
  products: [
    {
      name: 'MacBook Air 13" (M3)',
      priceLabel: '$1,099 (base MSRP)',
      priceNumeric: 1099,
      priceVerified: true,
      specs: {
        Processor: 'Apple M3 (8-core CPU)',
        Display: '13.6" Liquid Retina IPS, 500 nits',
        'Battery Life (Rated)': 'Up to 18 hours video playback',
        Weight: '1.24 kg',
        'Base RAM / SSD': '16 GB / 256 GB (updated base)',
      },
      pros: ['Silent fanless design', 'Strong single-core efficiency and battery endurance', 'High resale value'],
      cons: ['60 Hz display refresh rate', 'Limited port selection (2x Thunderbolt, MagSafe)'],
      bestFor: 'Long battery life, macOS users, quiet travel work',
    },
    {
      name: 'ASUS Zenbook 14 OLED (UX3405)',
      priceLabel: '~$950–$1,050 (varies by region)',
      priceNumeric: 999,
      priceVerified: false,
      specs: {
        Processor: 'Intel Core Ultra 7 155H / Ultra 5',
        Display: '14" 2.8K or FHD+ OLED, up to 120 Hz',
        'Battery Life (Rated)': '75 Wh battery (typically 10–13 hrs real use)',
        Weight: '1.20 kg',
        'Base RAM / SSD': '16 GB / 512 GB or 1 TB',
      },
      pros: ['Vibrant high-contrast OLED screen', 'Includes HDMI 2.1 and USB-A alongside Thunderbolt 4', 'More base storage for the price'],
      cons: ['Fan noise under sustained load', 'OLED glossy surface reflects direct sunlight'],
      bestFor: 'Media clarity, Windows port convenience, storage value',
    },
    {
      name: 'Lenovo Yoga Slim 7 (Gen 9 / Aura)',
      priceLabel: '~$980–$1,150 (configuration dependent)',
      priceNumeric: 1050,
      priceVerified: false,
      specs: {
        Processor: 'Intel Core Ultra / Snapdragon X options',
        Display: '14"–15.3" IPS or OLED (model dependent)',
        'Battery Life (Rated)': '70 Wh battery',
        Weight: '1.35 kg',
        'Base RAM / SSD': '16 GB / 512 GB',
      },
      pros: ['Comfortable keyboard travel for long writing sessions', 'Balanced thermal tuning'],
      cons: ['Specs vary noticeably across regional SKUs', 'Slightly heavier than Zenbook 14'],
      bestFor: 'Heavy typing, balanced Windows productivity',
    },
  ],
  recommendation:
    'Choose the MacBook Air M3 if battery endurance and silent operation matter most. Choose the ASUS Zenbook 14 OLED if you prefer Windows, built-in HDMI/USB-A ports, and 512 GB+ storage without paying extra.',
  transparency: {
    verifiedFacts: [
      'Apple MacBook Air 13" M3 weighs 1.24 kg with fanless cooling and dual Thunderbolt ports.',
      'ASUS Zenbook 14 OLED UX3405 houses a 75 Wh battery and includes HDMI 2.1 + USB-A.',
    ],
    estimates: [
      'Retail street prices for Windows configurations vary by region, tax, and seasonal discounts; shown values are typical estimates.',
      'Real-world battery hours depend on screen brightness and browser/video workloads.',
    ],
    uncertainties: [
      'Exact local stock availability and warranty terms at your retailer cannot be confirmed without a live listing.',
    ],
    citations: [],
  },
};

export const SAMPLE_SHOPPING_INPUT = {
  productName: 'Sony WH-1000XM5 Wireless Noise-Canceling Headphones (Store Promo)',
  budget: '3200',
  offerPrice: '2850',
  currency: 'MAD',
  notes: 'Daily commute and video calls, official 1-year warranty included, sealed box.',
};

export const SAMPLE_SHOPPING_RESULT: ShoppingResult = {
  productName: 'Sony WH-1000XM5 Wireless Noise-Canceling Headphones',
  budgetDisplay: '3,200 MAD',
  offerPriceDisplay: '2,850 MAD',
  verdict: 'worth_considering',
  verdictHeadline: 'Within budget by 350 MAD with strong noise-cancellation value',
  explanation:
    'At 2,850 MAD with a 1-year official warranty and sealed packaging, this offer sits 10.9% below your 3,200 MAD ceiling. Noise cancellation and call clarity are well-suited for commuting, provided you do not need compact folding hinges.',
  budgetFitNotes: [
    'Leaves 350 MAD headroom inside your 3,200 MAD budget.',
    'Confirm whether the warranty is handled by an authorized local distributor rather than a seller-only guarantee.',
    'Note that the WH-1000XM5 does not fold flat into a compact ball like the older XM4; check if the larger carrying case fits your bag.',
  ],
  alternatives: [
    {
      name: 'Sony WH-1000XM4',
      estimatedPrice: '~2,100–2,400 MAD',
      whyConsider: 'Folds more compactly for travel and saves roughly 450–750 MAD with very strong ANC.',
      tradeoff: 'Microphone clarity in windy environments is weaker than the XM5.',
    },
    {
      name: 'Bose QuietComfort Headphones',
      estimatedPrice: '~2,700–3,100 MAD',
      whyConsider: 'Lighter clamping force for long flights and physical tactile buttons.',
      tradeoff: 'Slightly shorter battery life (~24 hrs vs ~30 hrs on Sony).',
    },
  ],
  transparency: {
    verifiedFacts: [
      'Offer price (2,850 MAD) is 350 MAD under your 3,200 MAD maximum budget.',
      'Sony WH-1000XM5 uses a non-folding swivel cup design, unlike the folding WH-1000XM4.',
    ],
    estimates: [
      'Alternative price ranges (2,100–3,100 MAD) are market estimates and fluctuate across retailers.',
    ],
    uncertainties: [
      'Authenticity and distributor warranty coverage should be verified on the invoice and serial number before payment.',
    ],
    citations: [],
  },
};

export const SAMPLE_CONTRACT_TEXT = `RESIDENTIAL LEASE ADDENDUM — EARLY TERMINATION & DEPOSIT CLAUSE
1. Term & Notice: The Tenant agrees to a fixed 12-month term. Either party may terminate at the end of the initial term by giving written notice at least 60 calendar days prior to expiration; otherwise the lease automatically renews on a month-to-month basis at an indexed rate capped at +4%.
2. Early Exit Liquidated Damages: Should the Tenant vacate prior to Month 12 without mutual written release, Tenant owes an early-termination fee equal to two (2) months of base rent plus forfeiture of promotional first-month concessions, unless a qualified replacement tenant is approved by Landlord within 21 days.
3. Security Deposit & Wear: Normal wear and tear shall not be deducted from the security deposit. Landlord must provide an itemized accounting within 30 days of key handover.`;

export const SAMPLE_DOCUMENT_RESULT: DocumentAnalysisResult = {
  title: 'Residential Lease Addendum — Key Obligations & Risks',
  documentType: 'Lease Agreement Addendum',
  summary:
    'This addendum locks in a 12-month lease with a 60-day notice requirement before the end of the term. Leaving early triggers a 2-month rent penalty unless an approved replacement tenant takes over within 21 days.',
  keyFacts: [
    'Fixed initial term: 12 months.',
    'Required termination notice: minimum 60 calendar days in writing before expiration.',
    'Auto-renewal rule: converts to month-to-month if notice is missed, with rent increase capped at +4%.',
    'Early exit penalty: 2 months base rent plus repayment of first-month promotional discount.',
    'Deposit return timeline: itemized statement required within 30 days after returning keys.',
  ],
  complicatedTerms: [
    {
      term: 'Liquidated Damages',
      plainExplanation: 'A pre-agreed fixed penalty amount you must pay if you break the contract early, instead of calculating actual losses later.',
      contextNote: 'Here it equals 2 months of base rent plus any promotional discount you received.',
    },
    {
      term: 'Indexed Rate',
      plainExplanation: 'A rent increase tied to a percentage formula rather than staying frozen.',
      contextNote: 'This clause caps the increase at 4% if it rolls over month-to-month.',
    },
    {
      term: 'Normal Wear and Tear',
      plainExplanation: 'Expected everyday aging like minor scuffs or faded paint, which the landlord cannot charge to your deposit.',
      contextNote: 'Protects your security deposit when moving out.',
    },
  ],
  actionItems: [
    'Set a calendar reminder 75 days before the 12-month end date so you do not miss the 60-day written notice window.',
    'Take dated photos of every room at move-in and move-out to prove normal wear and tear.',
  ],
  transparency: {
    verifiedFacts: [
      'Document explicitly states a 60-calendar-day written notice window, +4% renewal cap, 2-month early-exit fee, and 30-day deposit accounting deadline.',
    ],
    estimates: [
      'Setting a 75-day reminder is a practical safety buffer suggested by BLAST.',
    ],
    uncertainties: [
      'Local housing laws in your municipality may override or limit liquidated-damages clauses; consult a local housing advisor if unsure.',
    ],
    citations: [],
  },
};

export const INITIAL_DEMO_DECISIONS: WorkspaceDecision[] = [
  {
    id: 'demo_comp_laptops',
    ownerId: 'guest',
    kind: 'comparison',
    title: SAMPLE_COMPARISON.title,
    summary: SAMPLE_COMPARISON.summary,
    language: 'en',
    isFavorite: true,
    data: { result: SAMPLE_COMPARISON },
    createdAtMs: Date.now() - 86400000 * 2,
    updatedAtMs: Date.now() - 86400000 * 2,
  },
  {
    id: 'demo_shop_headphones',
    ownerId: 'guest',
    kind: 'shopping',
    title: SAMPLE_SHOPPING_RESULT.productName,
    summary: SAMPLE_SHOPPING_RESULT.verdictHeadline,
    language: 'en',
    isFavorite: false,
    data: { result: SAMPLE_SHOPPING_RESULT },
    createdAtMs: Date.now() - 86400000,
    updatedAtMs: Date.now() - 86400000,
  },
  {
    id: 'demo_doc_lease',
    ownerId: 'guest',
    kind: 'document',
    title: SAMPLE_DOCUMENT_RESULT.title,
    summary: SAMPLE_DOCUMENT_RESULT.summary,
    language: 'en',
    isFavorite: true,
    data: { result: SAMPLE_DOCUMENT_RESULT },
    createdAtMs: Date.now() - 3600000 * 5,
    updatedAtMs: Date.now() - 3600000 * 5,
  },
];

export const INITIAL_DEMO_TASKS: WorkspaceTask[] = [
  {
    id: 'demo_task_1',
    ownerId: 'guest',
    title: 'Verify official distributor warranty serial number before buying headphones',
    notes: 'Ask the retailer for an itemized invoice with serial number.',
    priority: 'high',
    category: 'Shopping',
    completed: false,
    dueDate: '2026-12-14',
    createdAtMs: Date.now() - 3600000 * 4,
    updatedAtMs: Date.now() - 3600000 * 4,
  },
  {
    id: 'demo_task_2',
    ownerId: 'guest',
    title: 'Set 75-day calendar alert for lease termination notice',
    notes: 'Contract requires 60 calendar days written notice.',
    priority: 'medium',
    category: 'Housing',
    completed: false,
    dueDate: '2026-12-20',
    createdAtMs: Date.now() - 3600000 * 2,
    updatedAtMs: Date.now() - 3600000 * 2,
  },
];
