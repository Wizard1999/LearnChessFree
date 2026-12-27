import { FoldedNav, HeaderNavItems } from './components/HeaderNav'
import { useRef, useState } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { ContentProvider, RequireFullContent } from './lib/content'
import { Today } from './pages/Today'
import { Course } from './pages/Course'
import { Analysis } from './pages/Analysis'
import { LessonPage } from './pages/LessonPage'
import { Practice } from './pages/Practice'
import { Placement } from './pages/Placement'
import { PlayPage } from './pages/PlayPage'
import { Openings } from './pages/Openings'
import { Games } from './pages/Games'
import { Library } from './pages/Library'
import { Settings } from './pages/Settings'
import { LearningRecord } from './pages/Progress'
import { PlayPeople } from './pages/PlayPeople'
import { PlanPage } from './pages/Plan'
import { Lab } from './pages/Lab'
import { Drill } from './pages/Drill'
import { Roadmap } from './pages/Roadmap'
import { ReviewPage } from './pages/Review'
import { ReadingPage } from './pages/Reading'
import { SettingsDrawer } from './components/SettingsDrawer'
import { BRAND } from './brand'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Crest } from './components/Crest'
import { BuildStamp } from './components/BuildStamp'
import { SaveNotice } from './components/SaveNotice'
import { useLocation } from 'react-router-dom'
import { PhoneTabBar } from './components/PhoneTabBar'
import { SoundToggle } from './components/SoundToggle'
import { SettingsLink } from './components/SettingsLink'
import { SoundEvents } from './components/SoundEvents'
import { CelebrationLayer } from './components/CelebrationLayer'
import { MORE_LINKS } from './lib/phoneNav'
import { usePhone } from './lib/usePhone'
import { useHideOnScroll } from './lib/useHideOnScroll'

// The top bar (D72): the masthead, the Curriculum's three places (Curriculum, Electives, Constellations) centred, then More at the far right. Every other place is under More.
const more = MORE_LINKS // shared with the phone tab bar's More sheet

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const loc = useLocation()
  const phone = usePhone()
  useHideOnScroll(phone)
  const moreRef = useRef<HTMLDetailsElement>(null)
  return (
    <ContentProvider>
      <a href="#main" className="skiplink" onClick={e => { e.preventDefault(); const m = document.querySelector('main'); if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: false }) } }}>Skip to main content</a>
      <header className="top">
        <div className="brandblock"><NavLink to="/" className="brand"><Crest /><span>{BRAND.name.replace(/mate$/i, '')}<span className="mate">{BRAND.name.match(/mate$/i)?.[0]}</span></span><span className="motto">{BRAND.motto}</span></NavLink><span className="byline">{BRAND.byline.replace(BRAND.author, '')}<a href={BRAND.authorUrl} target="_blank" rel="noopener noreferrer">{BRAND.author}</a></span></div>
        <nav aria-label="Main">
          {!phone && <HeaderNavItems />}
          <div className="topright">
          {!phone && <><SoundToggle /><SettingsLink /></>}
          <details className="morenav" ref={moreRef} onClick={e => { if ((e.target as HTMLElement).closest('a, button.morebtn')) moreRef.current?.removeAttribute('open') }}>
            <summary className={more.some(([to]) => loc.pathname.startsWith(to)) ? 'on' : ''}>More</summary>
            <div className="morelist">
              {!phone && <FoldedNav />}
              {more.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{label}</NavLink>)}
              <button type="button" className="morebtn" aria-haspopup="dialog" onClick={() => setSettingsOpen(true)}>Settings</button>
            </div>
          </details>
          </div>
        </nav>
        {phone && <div className="topright"><SoundToggle /><button type="button" className="settingsbtn" aria-haspopup="dialog" aria-expanded={settingsOpen} onClick={() => setSettingsOpen(true)}>Settings</button></div>}
      </header>
      <SoundEvents />
      <CelebrationLayer />
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <SaveNotice />
      <ErrorBoundary resetKey={loc.pathname}>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/today" element={<Navigate to="/" replace />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/reading" element={<RequireFullContent><ReadingPage /></RequireFullContent>} />
        <Route path="/course" element={<RequireFullContent><Course /></RequireFullContent>} />
        <Route path="/lesson/:id" element={<LessonPage />} />
        <Route path="/practice" element={<RequireFullContent><Practice /></RequireFullContent>} />
        <Route path="/placement" element={<RequireFullContent><Placement /></RequireFullContent>} />
        <Route path="/plan" element={<RequireFullContent><PlanPage /></RequireFullContent>} />
        <Route path="/lab" element={<RequireFullContent><Lab /></RequireFullContent>} />
        <Route path="/record" element={<RequireFullContent><LearningRecord /></RequireFullContent>} />
        <Route path="/progress" element={<Navigate to="/record" replace />} />
        <Route path="/play" element={<PlayPage />} />
        <Route path="/people" element={<PlayPeople />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/engine" element={<Navigate to="/analysis" replace />} />
        <Route path="/openings" element={<Openings />} />
        <Route path="/drill" element={<Drill />} />
        <Route path="/games" element={<RequireFullContent><Games /></RequireFullContent>} />
        <Route path="/library" element={<RequireFullContent><Library /></RequireFullContent>} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<main className="page"><h1>Not found</h1></main>} />
      </Routes>
      </ErrorBoundary>
      <PhoneTabBar />
      <footer className="sitefooter">{BRAND.name} · Since {BRAND.since} · created by <a href={BRAND.authorUrl} target="_blank" rel="noopener noreferrer">{BRAND.author}</a>. Free software (GPL-3.0-or-later); the lessons are original work.<BuildStamp /></footer>
    </ContentProvider>
  )
}
