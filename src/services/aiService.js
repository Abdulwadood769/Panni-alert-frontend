import { api } from './api'
export async function analyzeWaterImage(file) {
  const result = await api.analyze(file)
  const a = result.analysis || result
  return { ...a, detected:a.detectedProblem || a.detected, urgency:a.urgencyScore ?? a.urgency, confidence:typeof a.confidence==='number'&&a.confidence<=1?Math.round(a.confidence*100):a.confidence, action:a.suggestedAction || a.action, evidence:(a.visualEvidence || []).join('; ') || a.evidence || 'No additional visual evidence returned.' }
}
