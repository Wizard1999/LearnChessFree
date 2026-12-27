// The Read record (O:\_skillatlas\standard\STANDARD.md, rule 3): what the learner has reread and when. It is kept apart from the exercise
// evidence on purpose: rereading fills these blocks and nothing else. It never raises a level, unlocks or recommends anything.
import type { LessonMeta, Skill } from '../types'
import { lessonsForSkill } from './lessonRoles'
import { STRAND_NAMES, TIER_GLOSS } from './missions'

export const READING_KEY = 'reading'
export const READING_LEVELS = [
  { name: 'Not reviewed', at: 0 }, { name: 'Reviewed once', at: 1 / 6 }, { name: 'Reviewed twice', at: 2 / 6 },
  { name: 'Reviewed often', at: 4 / 6 }, { name: 'Fully reviewed', at: 1 },
]

/** The skills that have a lesson to reread, with that lesson. */
export function readingItems(skills: Skill[], lessons: LessonMeta[]) {
  const lessonOf = new Map<string, LessonMeta>()
  for (const s of skills) { const l = lessonsForSkill(lessons, s.id); const first = l.teaching[0] ?? l.alsoTeaching[0]; if (first) lessonOf.set(s.id, first) }
  const items = skills.filter(s => lessonOf.has(s.id)).map(s => ({ id: s.id, name: s.title, area: s.strand, group: `${s.strand}.${s.tier}`, stage: s.tier, needs: [] as string[], detail: s.depths.D1?.outcome }))
  const strands = [...new Set(items.map(i => i.area))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  const groups = [...new Map(items.map(i => [i.group, { id: i.group, area: i.area, name: TIER_GLOSS[i.stage] ?? `Tier ${i.stage}`, tier: i.stage }])).values()].sort((a, b) => a.tier - b.tier)
  return { items, strands: strands.map(id => ({ id, name: STRAND_NAMES[id] ?? id })), groups, lessonOf }
}
