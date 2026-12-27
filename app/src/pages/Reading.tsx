// Reading review: the shared SkillAtlas blocks, filled by rereading on the 1, 2, 4, 8, 16, 32 day rule. No questions are asked here.
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../vendor/skillatlas.js'
import '../vendor/skillatlas.css'
import type { ReadingStore } from '../vendor/skillatlas'
import { strandColour, THEME } from '../components/ObservatoryMap'
import { kvGet, kvSet } from '../db'
import { useContent } from '../lib/content'
import { teachingCoreOf } from '../lib/coreLessons'
import { READING_KEY, READING_LEVELS, readingItems } from '../lib/reading'

export function ReadingPage() {
  const content = useContent()
  const navigate = useNavigate()
  const host = useRef<HTMLDivElement>(null)
  const [store, setStore] = useState<ReadingStore | null>(null)
  useEffect(() => { void kvGet<ReadingStore>(READING_KEY, {}).then(setStore) }, [])

  useEffect(() => {
    const el = host.current
    if (!el || !store || !window.SkillAtlas) return
    const r = readingItems([...content.skillById.values()], teachingCoreOf(content.lessons))
    const review = window.SkillAtlas.spacedReview({ get: () => store, save: () => { void kvSet(READING_KEY, store) } })
    const v = window.SkillAtlas.openBlocks({
      items: r.items,
      areas: r.strands.map(s => ({ ...s, colour: strandColour(el, s.id) })),
      groups: r.groups,
      stages: ['Start', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4', 'Tier 5', 'Tier 6', 'Tier 7', 'Tier 8'],
      levels: READING_LEVELS, review, progress: review.progress,
      storageKey: 'reading', words: { item: 'skills', explain: (n: number) => `Reading progress across ${n} skills. It counts rereading only, not what you can do.` },
      openLabel: 'Open the lesson',
      onOpen: (id: string) => { const l = r.lessonOf.get(id); if (l) navigate(`/lesson/${l.id}`) },
    }, { container: el })
    return v.close
  }, [store, content, navigate])

  return <main className="page">
    <h1>Reading review</h1>
    <p className="muted">Pick a block, reread the idea and press Reviewed. It comes back after 1, 2, 4, 8, 16 and 32 days. This is kept apart from your <Link to="/course">skill levels</Link>, which only exercises can raise.</p>
    <div ref={host} style={THEME} />
  </main>
}
