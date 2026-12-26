// Types for the shared SkillAtlas module (copied from O:\_skillatlas; edit it there, then copy). It sets window.SkillAtlas.
export interface AtlasView { close: () => void; pick: (id: string) => void; clear: () => void; fit: () => void; refresh: () => void }
declare global { interface Window { SkillAtlas?: { openMap: (data: unknown, opts?: { container?: HTMLElement; onClose?: () => void }) => AtlasView } } }
