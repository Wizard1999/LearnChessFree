import { describe, expect, it } from 'vitest'
import { readingItems, READING_LEVELS } from './reading'
import type { LessonMeta, Skill } from '../types'

const skill = (id: string, strand: string, tier: number) => ({ id, title: id, strand, tier, depths: { D1: { outcome: `do ${id}`, prereqs: [] } } }) as unknown as Skill
const lesson = (id: string, s: string) => ({ id, skill: s, title: id }) as unknown as LessonMeta

describe('the Read record', () => {
  it('holds only skills that have a lesson to reread', () => {
    const r = readingItems([skill('A.ONE', 'S2', 1), skill('A.TWO', 'S1', 1)], [lesson('L1', 'A.ONE')])
    expect(r.items.map(i => i.id)).toEqual(['A.ONE'])
    expect(r.strands.map(s => s.id)).toEqual(['S2'])
    expect(r.lessonOf.get('A.ONE')?.id).toBe('L1')
  })
  it('never calls rereading mastery', () => {
    for (const l of READING_LEVELS) expect(l.name.toLowerCase()).not.toMatch(/master|memor/)
  })
})
