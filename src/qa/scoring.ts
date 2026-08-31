import type { QAScore } from '../models/schema';

export const MAX_RETRIES = 2;
export const APPROVAL_THRESHOLD = 8.0;

export function evaluateScore(score: QAScore, attempt: number): { 
  approved: boolean, 
  canRetry: boolean, 
  reason: string 
} {
  const isApproved = score.overall >= APPROVAL_THRESHOLD;
  const canRetry = attempt < MAX_RETRIES;

  if (isApproved) {
    return { approved: true, canRetry: false, reason: 'Score meets or exceeds threshold.' };
  }

  if (!canRetry) {
    return { approved: false, canRetry: false, reason: 'Score below threshold and max retries reached.' };
  }

  return { approved: false, canRetry: true, reason: 'Score below threshold, retry allowed.' };
}
