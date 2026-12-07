import type { ComponentType } from 'react'
import type { SectionId } from '../data/site'
import { Hero } from './Hero'
import { About } from './About'
import { Experience } from './Experience'
import { Skills } from './Skills'
import { Photography } from './Photography'
import { Research } from './Research'
import { Contact } from './Contact'

/**
 * Maps a section id from `src/data/site.ts` to the component that renders it.
 * To add a section (Services, Case Notes…):
 *   1. create `src/sections/Services.tsx` exporting `Services`,
 *   2. add it here,
 *   3. set `enabled: true` for the matching entry in `SECTIONS`.
 * The page, navigation, scroll-spy and footer pick it up automatically.
 */
export const SECTION_REGISTRY: Partial<Record<SectionId, ComponentType>> = {
  home: Hero,
  about: About,
  experience: Experience,
  skills: Skills,
  photography: Photography,
  research: Research,
  contact: Contact,
  // services: Services,
  // blog: CaseNotes,
}
