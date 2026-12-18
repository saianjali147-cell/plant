import type { Language } from '../types';

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    brandName: 'PlantCare AI',
    navHome: 'Home',
    navScanner: 'Plant Scanner',
    navDashboard: 'Plant Dashboard',
    navCare: 'Plant Care',
    navAssistant: 'AI Assistant',
    navHistory: 'Scan History',
    navAbout: 'About Us',
    navAuth: 'Login / Sign Up',
    navProfile: 'Account',

    heroTitle: 'Give Your Plants a Healthier Life',
    heroSubtitle:
      'Discover plant diseases, monitor plant health, and get intelligent care recommendations with AI.',
    startScan: 'Start Plant Scan',
    exploreFeatures: 'Explore Features',
    openLibrary: 'Browse Plant Library',
    languageLabel: 'Language',
    themeLight: 'Light',
    themeDark: 'Dark',

    howItWorksTitle: 'How PlantCare AI Works',
    howItWorksSubtitle:
      'Three practical steps from leaf photo to actionable agricultural guidance.',
    step1Title: '01. Capture or Upload Leaf',
    step1Desc:
      'Take a clear photo with your phone camera or upload a JPG or PNG image from your device.',
    step2Title: '02. AI Disease & Symptom Analysis',
    step2Desc:
      'Our vision model inspects leaf discoloration, spots, wilting, and species traits without guesswork.',
    step3Title: '03. Personalized Care & Prevention',
    step3Desc:
      'Receive safe treatment paths, organic alternatives, watering plans, and scheduled care reminders.',

    featuresTitle: 'Built for Growers, Gardeners, and Agronomists',
    featuresSubtitle:
      'Every tool works together from real saved scan records and verified botanical knowledge.',
    benefitsTitle: 'Why Growers Trust PlantCare AI',
    faqTitle: 'Frequently Asked Questions',

    scannerTitle: 'Smart Plant Leaf Scanner',
    scannerSubtitle:
      'Upload a clear leaf image or capture one live with your camera to run real-time AI health classification.',
    uploadImage: 'Upload Leaf Image',
    useCamera: 'Use Camera',
    capturePhoto: 'Capture Photo',
    closeCamera: 'Close Camera',
    trySampleLeaf: 'Try Sample Tomato Leaf',
    analyzePlant: 'Analyze Plant',
    analyzingPlant: 'Analyzing Leaf Health...',
    supportedFormats: 'Supports JPG, JPEG, and PNG up to 10 MB',
    clearImage: 'Clear Image',
    aiUnavailableTitle: 'AI Detection Currently Unavailable',
    predictionDisclaimer:
      'Note: Image-based AI results are predictive assessments and not guaranteed clinical or agricultural diagnoses. Consult a local extension specialist before major crop interventions.',

    reportTitle: 'Plant Health Report',
    plantNameLabel: 'Identified Plant',
    detectedConditionLabel: 'Detected Condition',
    healthScoreLabel: 'Health Score',
    confidenceLabel: 'Prediction Confidence',
    severityLabel: 'Severity',
    symptomsTitle: 'Symptoms Identified',
    descriptionTitle: 'Condition Overview',
    causesTitle: 'Possible Causes',
    nextStepsTitle: 'Recommended Next Steps',
    treatmentTitle: 'Personalized Treatment & Care Plan',
    careMethodsLabel: 'Care Methods',
    safeTreatmentsLabel: 'Safe Treatments',
    organicAlternativesLabel: 'Organic Care Alternatives',
    wateringLabel: 'Watering Guidance',
    sunlightLabel: 'Sunlight Requirements',
    soilCareLabel: 'Soil Care',
    preventionLabel: 'Disease Prevention Tips',
    saveToHistory: 'Save to History',
    savedToHistory: 'Saved to History',
    addCareReminders: 'Add Care Reminders',
    downloadReport: 'Download Report',
    askAssistantContext: 'Ask PlantCare Assistant',

    statusHealthy: 'Healthy',
    statusAttention: 'Needs Attention',
    statusConcern: 'High Concern',

    dashboardTitle: 'Plant Health Dashboard',
    dashboardSubtitle:
      'Live overview calculated strictly from your saved plant scans and scheduled care reminders.',
    totalScanned: 'Total Plants Scanned',
    healthyPlants: 'Healthy Plants',
    needingAttention: 'Plants Needing Attention',
    pendingReminders: 'Upcoming Care Tasks',
    weeklyActivity: 'Weekly Monitoring Activity',
    healthBreakdown: 'Health Status Breakdown',
    recentScans: 'Recent Scan History',
    careReminders: 'Upcoming Care Reminders',
    emptyDashboardTitle: 'No Plant Scans Recorded Yet',
    emptyDashboardDesc:
      'Your dashboard tracks real scans and care tasks. Scan your first plant leaf to populate health insights.',

    careTitle: 'Plant Care & Maintenance',
    careSubtitle:
      'Schedule watering, fertilizing, sunlight checks, and pruning tasks, or explore the botanical plant library.',
    tabCalendar: 'Care Calendar',
    tabLibrary: 'Plant Library',
    addTaskTitle: 'Schedule Care Activity',
    saveTask: 'Add Care Task',
    searchLibraryPlaceholder: 'Search by plant name, species, or disease...',

    assistantTitle: 'PlantCare Assistant',
    assistantSubtitle:
      'Ask questions about plant diseases, watering schedules, soil health, fertilizers, sunlight, and organic care.',
    sendMessage: 'Send',
    clearChat: 'Clear Conversation',
    chatPlaceholder: 'Ask about yellow leaves, watering frequency, soil pH, or organic pest control...',

    historyTitle: 'Saved Scan History',
    historySubtitle:
      'Review past AI health reports, track recovery progress, compare two scans side by side, or remove old records.',
    compareScans: 'Compare Scans',
    exitCompare: 'Exit Comparison',
    deleteRecord: 'Delete',
    viewReport: 'View Full Report',

    aboutTitle: 'About PlantCare AI',
    aboutSubtitle:
      'Making practical agricultural diagnostics and organic plant care accessible to home gardeners and farmers.',
  },
  te: {
    brandName: 'PlantCare AI',
    navHome: 'హోమ్',
    navScanner: 'మొక్కల స్కానర్',
    navDashboard: 'డాష్‌బోర్డ్',
    navCare: 'మొక్కల సంరక్షణ',
    navAssistant: 'AI సహాయకుడు',
    navHistory: 'స్కాన్ చరిత్ర',
    navAbout: 'మా గురించి',
    navAuth: 'లాగిన్ / సైన్ అప్',
    navProfile: 'ఖాతా',

    heroTitle: 'మీ మొక్కలకు ఆరోగ్యకరమైన జీవితాన్ని ఇవ్వండి',
    heroSubtitle:
      'AI సహాయంతో మొక్కల వ్యాధులను గుర్తించండి, మొక్కల ఆరోగ్యాన్ని పర్యవేక్షించండి మరియు సరైన సంరక్షణ సూచనలు పొందండి.',
    startScan: 'మొక్క స్కాన్ ప్రారంభించండి',
    exploreFeatures: 'ఫీచర్లను చూడండి',
    openLibrary: 'మొక్కల లైబ్రరీ చూడండి',
    languageLabel: 'భాష',
    themeLight: 'లైట్',
    themeDark: 'డార్క్',

    howItWorksTitle: 'PlantCare AI ఎలా పనిచేస్తుంది',
    howItWorksSubtitle:
      'ఆకు ఫోటో నుండి ఖచ్చితమైన వ్యవసాయ సంరక్షణ సూచనల వరకు మూడు సులభమైన దశలు.',
    step1Title: '01. ఆకు ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి',
    step1Desc:
      'మీ ఫోన్ కెమెరాతో స్పష్టమైన ఫోటో తీయండి లేదా JPG/PNG చిత్రాన్ని అప్‌లోడ్ చేయండి.',
    step2Title: '02. AI వ్యాధి & లక్షణాల విశ్లేషణ',
    step2Desc:
      'మా AI నమూనా ఆకు రంగు మార్పులు, మచ్చలు మరియు మొక్క జాతిని ఖచ్చితంగా పరిశీలిస్తుంది.',
    step3Title: '03. వ్యక్తిగత సంరక్షణ & నివారణ',
    step3Desc:
      'సురక్షిత చికిత్సా పద్ధతులు, సేంద్రీయ ప్రత్యామ్నాయాలు మరియు నీటి షెడ్యూల్‌ను పొందండి.',

    featuresTitle: 'రైతులు మరియు తోటమాలి కోసం రూపొందించబడింది',
    featuresSubtitle:
      'మీ సేవ్ చేసిన స్కాన్ రికార్డులు మరియు వృక్షశాస్త్ర సమాచారంతో అన్ని సాధనాలు పనిచేస్తాయి.',
    benefitsTitle: 'PlantCare AI ఎందుకు ఎంచుకోవాలి',
    faqTitle: 'తరచుగా అడిగే ప్రశ్నలు',

    scannerTitle: 'స్మార్ట్ మొక్కల ఆకు స్కానర్',
    scannerSubtitle:
      'నిజ-సమయ AI ఆరోగ్య విశ్లేషణ కోసం ఆకు ఫోటోను అప్‌లోడ్ చేయండి లేదా కెమెరాతో తీయండి.',
    uploadImage: 'ఆకు చిత్రాన్ని అప్‌లోడ్ చేయండి',
    useCamera: 'కెమెరా ఉపయోగించండి',
    capturePhoto: 'ఫోటో తీయండి',
    closeCamera: 'కెమెరా మూసివేయండి',
    trySampleLeaf: 'నమూనా టమాటా ఆకును పరీక్షించండి',
    analyzePlant: 'మొక్కను విశ్లేషించండి',
    analyzingPlant: 'ఆకు ఆరోగ్యాన్ని విశ్లేషిస్తోంది...',
    supportedFormats: '10 MB వరకు JPG, JPEG మరియు PNG ఫైల్‌లకు మద్దతు ఉంది',
    clearImage: 'చిత్రాన్ని తొలగించండి',
    aiUnavailableTitle: 'AI గుర్తింపు ప్రస్తుతం అందుబాటులో లేదు',
    predictionDisclaimer:
      'గమనిక: చిత్ర ఆధారిత AI ఫలితాలు అంచనాలు మాత్రమే, ఇవి ఖచ్చితమైన వైద్య లేదా వ్యవసాయ నిర్ధారణలు కావు.',

    reportTitle: 'మొక్క ఆరోగ్య నివేదిక',
    plantNameLabel: 'గుర్తించిన మొక్క',
    detectedConditionLabel: 'గుర్తించిన స్థితి',
    healthScoreLabel: 'ఆరోగ్య స్కోరు',
    confidenceLabel: 'అంచనా విశ్వాసం',
    severityLabel: 'తీవ్రత',
    symptomsTitle: 'గుర్తించిన లక్షణాలు',
    descriptionTitle: 'పరిస్థితి వివరణ',
    causesTitle: 'సంభావ్య కారణాలు',
    nextStepsTitle: 'తదుపరి చర్యలు',
    treatmentTitle: 'వ్యక్తిగత చికిత్స & సంరక్షణ ప్రణాళిక',
    careMethodsLabel: 'సంరక్షణ పద్ధతులు',
    safeTreatmentsLabel: 'సురక్షిత చికిత్సలు',
    organicAlternativesLabel: 'సేంద్రీయ సంరక్షణ ప్రత్యామ్నాయాలు',
    wateringLabel: 'నీటిపారుదల సూచనలు',
    sunlightLabel: 'సూర్యరశ్మి అవసరాలు',
    soilCareLabel: 'నేల సంరక్షణ',
    preventionLabel: 'వ్యాధి నివారణ చిట్కాలు',
    saveToHistory: 'చరిత్రలో సేవ్ చేయండి',
    savedToHistory: 'చరిత్రలో సేవ్ చేయబడింది',
    addCareReminders: 'సంరక్షణ రిమైండర్లు జోడించండి',
    downloadReport: 'నివేదిక డౌన్‌లోడ్ చేయండి',
    askAssistantContext: 'PlantCare సహాయకుడిని అడగండి',

    statusHealthy: 'ఆరోగ్యంగా ఉంది',
    statusAttention: 'శ్రద్ధ అవసరం',
    statusConcern: 'అధిక ఆందోళన',

    dashboardTitle: 'మొక్కల ఆరోగ్య డాష్‌బోర్డ్',
    dashboardSubtitle:
      'మీరు సేవ్ చేసిన మొక్కల స్కాన్‌లు మరియు సంరక్షణ రిమైండర్ల ఆధారంగా నిజమైన గణాంకాలు.',
    totalScanned: 'మొత్తం స్కాన్ చేసిన మొక్కలు',
    healthyPlants: 'ఆరోగ్యకరమైన మొక్కలు',
    needingAttention: 'శ్రద్ధ అవసరమైన మొక్కలు',
    pendingReminders: 'రాబోయే సంరక్షణ పనులు',
    weeklyActivity: 'వారపు పర్యవేక్షణ కార్యాచరణ',
    healthBreakdown: 'ఆరోగ్య స్థితి విభజన',
    recentScans: 'ఇటీవలి స్కాన్ చరిత్ర',
    careReminders: 'రాబోయే సంరక్షణ రిమైండర్లు',
    emptyDashboardTitle: 'ఇంకా మొక్కల స్కాన్‌లు నమోదు కాలేదు',
    emptyDashboardDesc:
      'మీ డాష్‌బోర్డ్ నిజమైన స్కాన్‌లను చూపిస్తుంది. ప్రారంభించడానికి మీ మొదటి ఆకును స్కాన్ చేయండి.',

    careTitle: 'మొక్కల సంరక్షణ & క్యాలెండర్',
    careSubtitle:
      'నీరు పోయడం, ఎరువులు, సూర్యరశ్మి మరియు కత్తిరింపు పనులను షెడ్యూల్ చేయండి లేదా మొక్కల లైబ్రరీని చూడండి.',
    tabCalendar: 'సంరక్షణ క్యాలెండర్',
    tabLibrary: 'మొక్కల లైబ్రరీ',
    addTaskTitle: 'సంరక్షణ పనిని షెడ్యూల్ చేయండి',
    saveTask: 'పనిని జోడించండి',
    searchLibraryPlaceholder: 'మొక్క పేరు, జాతి లేదా వ్యాధితో వెతకండి...',

    assistantTitle: 'PlantCare సహాయకుడు',
    assistantSubtitle:
      'మొక్కల వ్యాధులు, నీటి షెడ్యూల్‌లు, నేల ఆరోగ్యం, ఎరువులు మరియు సేంద్రీయ తోటపని గురించి అడగండి.',
    sendMessage: 'పంపండి',
    clearChat: 'సంభాషణను క్లియర్ చేయండి',
    chatPlaceholder: 'ఆకులు పసుపు రంగులోకి మారడం, నీరు పోయడం లేదా సేంద్రీయ నివారణ గురించి అడగండి...',

    historyTitle: 'సేవ్ చేసిన స్కాన్ చరిత్ర',
    historySubtitle:
      'గత AI నివేదికలను చూడండి, రెండు స్కాన్‌లను పోల్చండి లేదా అనవసరమైన రికార్డులను తొలగించండి.',
    compareScans: 'స్కాన్‌లను పోల్చండి',
    exitCompare: 'పోలిక ముగించండి',
    deleteRecord: 'తొలగించండి',
    viewReport: 'పూర్తి నివేదిక చూడండి',

    aboutTitle: 'PlantCare AI గురించి',
    aboutSubtitle:
      'తోటమాలి మరియు రైతుల కోసం సులభమైన మరియు విశ్వసనీయ AI మొక్కల ఆరోగ్య సహాయ వేదిక.',
  },
};

export function t(lang: Language, key: string): string {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
}
