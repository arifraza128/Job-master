export interface Parseability {
  status: 'good' | 'warning' | 'poor' | string;
  score: number;
  extraction_success: boolean;
  page_count: number;
  contact_extracted: Record<string, boolean>;
  sections_detected: string[];
  layout_risks: string[];
  anti_gaming_flags: string[];
  issues: string[];
  notes: string[];
}

export interface ComponentScore {
  name: string;
  score: number;
  max_score: number;
  applicable: boolean;
  matched: string[];
  not_evidenced: string[];
  evidence: string[];
  confidence: string;
  notes: string;
}

export interface Recommendation {
  id: string;
  priority: 'high' | 'medium' | 'low' | string;
  category: string;
  title: string;
  reason: string;
  evidence_source: string;
  safe_to_apply: boolean;
  requires_user_confirmation: boolean;
  suggested_action: string;
}

export interface SkillToConfirm {
  skill: string;
  requirement_type: string;
  status: string;
  guidance: string;
}

export interface AnalysisResponse {
  analysis_id: string;
  resume_id: string | null;
  match_score: number;
  baseline_score: number;
  ml_calibrated_score: number | null;
  domain_compatibility_prob: number | null;
  score_type: string;
  confidence_level: string;
  confidence_band: number[];
  abstained: boolean;
  one_line_summary: string;
  parseability: Parseability;
  components: ComponentScore[];
  weights_used: Record<string, number>;
  lexical_signals: Record<string, number>;
  recommendations: Recommendation[];
  skills_to_develop_or_confirm: SkillToConfirm[];
  model_version: string;
  taxonomy_version: string;
  input_fingerprint: string;
  limitations: string[];
}

export interface GenerateResponse {
  resume_id: string;
  output_format: 'latex' | 'docx' | 'pdf';
  filename: string;
  revised_plain_text: string;
  diff_unified: string;
  change_log: Array<{ section: string; change: string; evidence_source: string }>;
  latex_source: string | null;
  file_base64: string;
  validation: Record<string, unknown>;
}

export interface DeleteResponse {
  resume_id: string;
  deleted: boolean;
  purged_analyses_count: number;
  purged_file_on_disk: boolean;
  verified_db_absent: boolean;
}
