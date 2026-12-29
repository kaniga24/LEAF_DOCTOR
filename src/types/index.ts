export type DiseaseCategory =
  | 'Fungal diseases'
  | 'Bacterial diseases'
  | 'Viral diseases'
  | 'Pest damage'
  | 'Nutrient deficiencies'
  | 'Environmental stress';

export type SeverityLevel = 'Healthy' | 'Mild' | 'Moderate' | 'Severe' | 'Uncertain';
export type HealthStatus = 'Healthy' | 'Diseased' | 'Uncertain';

export interface User {
  id: string;
  name: string;
  email: string;
  organization: string;
  role_label: string;
  farm_notes: string;
  created_at: string;
}

export interface DiseaseEntry {
  id: string;
  slug: string;
  name: string;
  scientific_name: string;
  category: DiseaseCategory;
  severity_typical: 'Mild' | 'Moderate' | 'Severe';
  affected_plants: string[];
  image_url: string | null;
  summary: string;
  symptoms: string[];
  causes: string[];
  environmental_conditions: string;
  treatment_options: string[];
  prevention: string[];
  educational_notes: string;
  featured: boolean;
}

export interface DetectionRecord {
  id: string;
  analysis_code: string;
  image_url: string;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number;
  image_width: number | null;
  image_height: number | null;
  is_plant_leaf: boolean;
  plant_name: string;
  scientific_name: string;
  disease_name: string;
  disease_category: string;
  health_status: HealthStatus;
  severity: SeverityLevel;
  confidence_level: string;
  confidence_note: string;
  visual_summary: string;
  observable_symptoms: string[];
  possible_causes: string[];
  treatment_recommendations: string[];
  prevention_guidance: string[];
  additional_notes: string;
  engine_source: string;
  created_at: string;
}

export interface AnalyticsOverview {
  total_analyses: number;
  healthy_count: number;
  diseased_count: number;
  uncertain_count: number;
  severity_distribution: Array<{ name: string; count: number }>;
  top_diseases: Array<{ name: string; category: string; count: number }>;
  recent_analyses: DetectionRecord[];
}

export interface CategoryDistributionItem {
  category: string;
  count: number;
}

export interface MonthlyTrendItem {
  month: string;
  total: number;
  healthy: number;
  diseased: number;
  uncertain: number;
}
