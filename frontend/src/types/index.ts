export interface Candidate {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  gender?: string;
  birth_date?: string;
  applied_position?: string;
  education: Education[];
  work_experience: WorkExperience[];
  skills: string[];
  self_introduction?: string;
  resume_file_path?: string;
  source?: string;
  stage: PipelineStage;
  created_at: string;
  updated_at: string;
}

export interface Education {
  degree: string;
  school: string;
  major: string;
  start: string;
  end: string;
}

export interface WorkExperience {
  company: string;
  title: string;
  start: string;
  end: string;
  description: string;
}

export type PipelineStage =
  | 'applied'
  | 'screening'
  | 'interview_1'
  | 'interview_2'
  | 'interview_3'
  | 'offer'
  | 'hired'
  | 'rejected';

export interface Evaluation {
  id: number;
  candidate_id: number;
  dimension: string;
  score: number;
  comments?: string;
  evaluator?: string;
  created_at: string;
}

export interface Interview {
  id: number;
  candidate_id: number;
  round: number;
  interviewer?: string;
  interview_date?: string;
  interview_type: 'phone' | 'video' | 'onsite';
  result: 'pending' | 'pass' | 'fail';
  feedback?: string;
  created_at: string;
}

export interface QuestionnaireTemplate {
  id: number;
  title: string;
  description?: string;
  questions: QuestionItem[];
  is_active: boolean;
  created_at: string;
}

export interface QuestionItem {
  id: string;
  type: 'text' | 'select' | 'multiselect' | 'rating';
  label: string;
  options?: string[];
  required?: boolean;
}

export interface QuestionnaireResponse {
  id: number;
  candidate_id: number;
  template_id: number;
  answers: Record<string, any>;
  created_at: string;
}
