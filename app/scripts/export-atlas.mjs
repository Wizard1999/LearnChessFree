// Writes Scholarmate's curriculum as a package for the shared map (format: O:\_skillatlas\packages\FORMAT.md).
// Run from app/: node scripts/export-atlas.mjs <output.json>. Uses the app's own stage and prerequisite logic.
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const out = process.argv[2]
if (!out) throw new Error('usage: node scripts/export-atlas.mjs <output.json>')
const read = f => JSON.parse(readFileSync(`public/content/${f}`, 'utf8'))
const list = (j, key) => Array.isArray(j) ? j : j[key]
const skills = list(read('skills.json'), 'skills'), lessons = list(read('lessons.json'), 'lessons')

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
const load = m => vite.ssrLoadModule(`/src/lib/${m}.ts`)
const [{ skillHomeStages, stageSentence }, { skillEdges }, { PATH_STAGES }, { STRAND_NAMES }, { primaryLesson }, { teachingCoreOf }] =
  await Promise.all(['skillStages', 'mapLayout', 'pathStages', 'missions', 'lessonRoles', 'coreLessons'].map(load))

const core = teachingCoreOf(lessons), home = skillHomeStages(skills, core), edges = skillEdges(skills)
const colours = ['#F4C542', '#3FB9A3', '#F06445', '#8C9CFF', '#52B6D6', '#B58CE8', '#9AAA2A', '#E8789F', '#F29B38', '#6CCBB1', '#8FB0FF'] // the dark strand tokens in styles/palette.css
const strands = [...new Set(skills.map(s => s.strand))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
const groups = strands.map(id => ({ id, name: STRAND_NAMES[id] ?? id, colour: colours[(Number(id.slice(1)) - 1) % colours.length], parent: null }))
const items = skills.map(s => {
  const lesson = primaryLesson(core, s.id, () => false), test = s.depths.D1?.outcome
  return { id: s.id, name: s.title, group: s.strand, stage: home.get(s.id) ?? 0, needs: [...new Set(edges.filter(e => e.to === s.id && e.from !== s.id).map(e => e.from))],
    ...(test ? { test } : {}), ...(lesson ? { url: `https://andrewvalentine.net/Scholarmate/#/lesson/${lesson.id}` } : {}) }
})
await vite.close()

writeFileSync(out, JSON.stringify({
  format: 'atlas-package/1', project: 'scholarmate', title: 'Scholarmate: chess', access: 'guest', made: new Date().toISOString().slice(0, 10),
  covers: `All ${items.length} chess skills with their prerequisites and stages. Lessons, exercises and the library are not in the package; items link to the app.`,
  stages: PATH_STAGES.map((_, i) => stageSentence(i)), groups, items,
  doors: [{ from: 'gm_chess', to: 'S1' }], counts: { items: items.length, groups: groups.length },
}, null, 1))
console.log(`${items.length} items, ${groups.length} groups, ${items.filter(i => i.url).length} with a lesson link`)
