export type Language = 'en' | 'te';

export type PageRoute =
  | 'home'
  | 'scanner'
  | 'dashboard'
  | 'care'
  | 'assistant'
  | 'history'
  | 'about'
  | 'auth';

export type PlantStatus = 'Healthy' | 'Needs Attention' | 'High Concern';
export type PlantClassification = 'Healthy' | 'Potentially Diseased' | 'Unclear';
export type SeverityLevel = 'None' | 'Low' | 'Moderate' | 'High';

export interface TreatmentRecommendations {
  careMethods: string[];
  safeTreatments: string[];
  organicAlternatives: string[];
  watering: string;
  sunlight: string;
  soilCare: string;
  preventionTips: string[];
}

export interface PlantAnalysisResult {
  isPlantImage: boolean;
  rejectionReason: string;
  plantName: string;
  status: PlantStatus;
  classification: PlantClassification;
  detectedDisease: string;
  healthScore: number;
  confidence: number;
  severity: SeverityLevel;
  symptoms: string[];
  diseaseDescription: string;
  possibleCauses: string[];
  nextSteps: string[];
  treatmentRecommendations: TreatmentRecommendations;
}

export interface PlantScanRecord {
  id: string;
  userId: string;
  createdAt: string;
  imageDataUrl: string;
  analysis: PlantAnalysisResult;
  notes?: string;
}

export type CareCategory = 'Watering' | 'Fertilizer' | 'Sunlight' | 'Pruning';
export type CareFrequency = 'Once' | 'Daily' | 'Weekly' | 'Biweekly' | 'Monthly';

export interface CareTask {
  id: string;
  userId: string;
  plantName: string;
  category: CareCategory;
  title: string;
  dueDate: string; // YYYY-MM-DD
  frequency: CareFrequency;
  notes?: string;
  completed: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  growerType: 'Home Gardener' | 'Urban Grower' | 'Farmer' | 'Agronomist';
  location: string;
  createdAt: string;
}

export interface PlantLibraryEntry {
  id: string;
  commonName: string;
  commonNameTe: string;
  scientificName: string;
  category: 'Vegetable' | 'Crop' | 'Fruit' | 'Houseplant' | 'Herb';
  sunlight: string;
  watering: string;
  soilPh: string;
  idealTemp: string;
  commonDiseases: string[];
  organicPrevention: string[];
}

export interface NotificationToast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
