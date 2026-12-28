export interface Problem {
  code: string;
  name: string;
  types?: { name: string }[];
  time_limit?: number;
  /** Kilobytes. */
  memory_limit?: number;
  points?: number;
  ac_rate?: number;
  description?: string;
  authors?: string[];
}

export interface Submission {
  id: number;
  problem: string;
  user: string;
  date?: string;
  time?: number | null;
  memory?: number | null;
  points?: number | null;
  result?: string | null;
  language: string;
}

export interface TestCase {
  case: number;
  status: string;
  time?: number | null;
  memory?: number | null;
  points?: number | null;
  total_points?: number | null;
  feedback?: string;
}

export interface SubmissionDetail extends Submission {
  source?: string;
  error?: string;
  test_cases?: TestCase[];
}

export interface ApiObject<T> { data: { object: T } }
export interface ApiList<T> { data: { objects: T[]; total_objects: number } }

export const pointsOf = (problem: Problem) => problem.points || 100;
export const memoryMb = (problem?: Problem) => problem?.memory_limit ? Math.round(problem.memory_limit / 1024) : 256;
