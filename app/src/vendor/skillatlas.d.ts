// Types for the shared SkillAtlas module (copied from O:\_skillatlas; edit it there, then copy). It sets window.SkillAtlas.
export interface AtlasView { close: () => void; pick: (id: string) => void; clear: () => void; fit: () => void; refresh: () => void }
/** The read-and-click record: nothing in it is evidence of skill, only of what was reread and when. */
export interface ReadingStore { rev?: Record<string, unknown>; opened?: Record<string, number>; revDay?: unknown }
export interface AtlasReview { steps: number; progress: (id: string) => { fill: number; due: boolean; count: number }; review: (id: string) => boolean }
declare global { interface Window { SkillAtlas?: {
  openMap: (data: unknown, opts?: { container?: HTMLElement; onClose?: () => void }) => AtlasView
  openBlocks: (data: unknown, opts?: { container?: HTMLElement; onClose?: () => void }) => { close: () => void }
  spacedReview: (opts: { get: () => ReadingStore; save: () => void; today?: () => number }) => AtlasReview
} } }
