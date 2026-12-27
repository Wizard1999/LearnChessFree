// The Observatory, drawn by the shared SkillAtlas map (src/vendor, also used by Paideia and the combat library). This file is only the chess adapter:
// skills, stages and levels in, the picked skill out. Levels stay evidence-based (lib/missions); there is no review button here.
import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import '../vendor/skillatlas.js'
import '../vendor/skillatlas.css'
import type { AtlasView } from '../vendor/skillatlas'
import { skillEdges } from '../lib/mapLayout'
import { onMapJump } from '../lib/mapJump'
import { LEVEL_NAMES, STRAND_NAMES, TIER_GLOSS, type NodeProgress } from '../lib/missions'
import { PATH_STAGES } from '../lib/pathStages'
import { skillHomeStages, skillReturns, stageSentence } from '../lib/skillStages'
import type { LessonMeta, Skill } from '../types'

/** Each strand's colour is the look's own token (styles/palette.css). The canvas needs the resolved value, so it is read from the page. */
export const strandColour = (el: HTMLElement, strand: string) => { const css = getComputedStyle(el); return css.getPropertyValue(`--${strand.toLowerCase()}-line`).trim() || css.getPropertyValue('--text-secondary').trim() || 'gray' }

export const THEME = {
  '--sa-bg': 'var(--bg)', '--sa-card': 'var(--surface)', '--sa-ink': 'var(--text)', '--sa-soft': 'var(--text-secondary)', '--sa-line': 'var(--divider)',
  '--sa-accent': 'var(--accent)', '--sa-on-accent': 'var(--bg)',
} as CSSProperties

interface Props { skills: Skill[]; progress: Map<string, NodeProgress>; picked: string | null; onPick: (id: string | null) => void; lessons: LessonMeta[]; recommended?: string | null; phoneLead?: ReactNode }

export function ObservatoryMap({ skills, progress, picked, onPick, lessons, recommended = null, phoneLead }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<AtlasView | null>(null)
  const selected = useRef<string | null>(null) // what the map itself shows as chosen, so React and the canvas do not echo each other
  const live = useRef({ progress, onPick, picked }); live.current = { progress, onPick, picked }
  const homeStages = useMemo(() => skillHomeStages(skills, lessons), [skills, lessons])
  // redraw from scratch only when what is shown changes: the percentages in the key and on the slices are worked out once, at opening
  const signature = skills.map(s => { const p = progress.get(s.id); return `${p?.level ?? 0}${p?.due ? 'd' : ''}` }).join('') + (recommended ?? '')

  useEffect(() => {
    const el = host.current
    // no canvas or resize observer (tests, very old browsers): the lesson list still works
    if (!el || !window.SkillAtlas || typeof ResizeObserver === 'undefined' || typeof CanvasRenderingContext2D === 'undefined') return
    const needs = new Map<string, string[]>()
    for (const e of skillEdges(skills)) needs.set(e.to, [...(needs.get(e.to) ?? []), e.from])
    const strands = [...new Set(skills.map(s => s.strand))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    const of = (id: string) => live.current.progress.get(id)
    const data = {
      items: skills.map(s => ({ id: s.id, name: s.title, area: s.strand, group: `${s.strand}.${s.tier}`, stage: homeStages.get(s.id) ?? 0, needs: [...(needs.get(s.id) ?? [])], alsoStages: skillReturns(s, lessons).map(r => r.stageIndex) })),
      areas: strands.map(id => ({ id, name: STRAND_NAMES[id] ?? id, colour: strandColour(el, id) })),
      groups: [...new Map(skills.map(s => [`${s.strand}.${s.tier}`, { id: `${s.strand}.${s.tier}`, area: s.strand, name: TIER_GLOSS[s.tier] ?? `Tier ${s.tier}`, tier: s.tier }])).values()].sort((a, b) => a.tier - b.tier),
      stages: PATH_STAGES.map((_, i) => stageSentence(i)),
      levels: LEVEL_NAMES.map((name, i) => ({ name, at: i / 4 })),
      progress: (id: string) => { const p = of(id); const assumed = !!p && p.level === 0 && p.levelWithAssumed > 0; return { fill: (p?.level ?? 0) / 4, due: !!p?.due, late: !!p?.due, state: assumed ? 'assumed' : 'none' } },
      next: () => recommended ?? undefined,
      centre: 'FND.BOARD',
      storageKey: 'observatory',
      words: { item: 'skills' },
      helpText: 'Rings are stages of the path: each ring outward is later. Slices are subjects, named around the edge. Lines join a skill to the skills that build on it.',
      onSelect: (id: string | null) => { selected.current = id; if (id !== live.current.picked) live.current.onPick(id) },
    }
    const v = window.SkillAtlas.openMap(data, { container: el })
    view.current = v
    selected.current = null
    if (live.current.picked) v.pick(live.current.picked)
    const theme = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => { for (const a of data.areas) a.colour = strandColour(el, a.id); v.refresh() }) : null
    theme?.observe(document.documentElement, { attributes: true })
    return () => { theme?.disconnect(); view.current = null; v.close() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skills, lessons, homeStages, signature])

  useEffect(() => {
    if (picked === selected.current) return
    if (picked) view.current?.pick(picked); else view.current?.clear()
  }, [picked])
  useEffect(() => onMapJump(j => view.current?.pick(j.skill)), [])

  return <div className="atlaswrap">
    {phoneLead && <div className="atlasphonelead">{phoneLead}</div>}
    <div ref={host} className="observatory" style={THEME} />
  </div>
}
