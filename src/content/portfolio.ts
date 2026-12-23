import { present } from './rules.ts'
import type { SolutionSlug } from './types'

export const solutionLabels: Record<SolutionSlug, string> = {
  'telecom-tower-monopole': 'Telecom Tower & Monopole',
  'rapid-deployment-system': 'Rapid Deployment System',
  'smart-pole-lamp-pole': 'Smart Pole & Lamp Pole',
}

/** The category's name as set on the Portfolio page, else the usual one. */
export function solutionName(solution: SolutionSlug, categories: { solution?: string; name?: string }[] = []): string {
  const name = categories.find(item => item.solution === solution)?.name
  return present(name) ? name : solutionLabels[solution]
}
