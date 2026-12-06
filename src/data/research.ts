/**
 * Research projects.
 *
 * `featured` is rendered as the large card; anything in `projects` shows up in
 * the "More projects" grid underneath. To add a publication or a new project,
 * append an object to `projects` — no component changes required.
 */

export interface ResearchProject {
  id: string
  title: string
  /** Short overview shown on the card. */
  summary: string
  /** Longer abstract. Shown in the expandable "Read abstract" panel. */
  abstract?: string
  /** e.g. "Principal investigator", "Co-author". Leave undefined until confirmed. */
  role?: string
  setting?: string
  /** Free-form tags: discipline, methodology, status… */
  tags: string[]
  period?: string
  /** Link to a paper, preprint, poster or PDF. */
  link?: { label: string; href: string }
  /** PDF in /public, e.g. "/research/ncd-sylhet.pdf". */
  pdf?: string
}

export const FEATURED_PROJECT: ResearchProject = {
  id: 'ncd-sylhet',
  title: 'Non-Communicable Diseases Among the Adult Rural Population of Sylhet District',
  summary:
    'A community-based study of how common non-communicable diseases are among adults living in rural Sylhet District, and which risk factors sit behind them.',
  // TODO: replace with the final abstract once the paper is written up.
  abstract:
    'Non-communicable diseases are increasingly the leading cause of illness and death in Bangladesh, yet most of what is known comes from urban populations. This project looks at the adult rural population of Sylhet District to describe the prevalence of common non-communicable conditions and the behavioural and metabolic risk factors associated with them. The findings are intended to inform community-level prevention and primary-care planning in the region.',
  role: 'Student researcher',
  setting: 'Rural Sylhet District, Bangladesh',
  tags: ['Community medicine', 'NCD epidemiology', 'Rural health'],
}

export const PROJECTS: ResearchProject[] = [
  // Example of a future entry — copy, fill in, and remove this comment:
  // {
  //   id: 'second-project',
  //   title: 'Title of the next paper or project',
  //   summary: 'One or two sentences on the question and the approach.',
  //   role: 'Co-author',
  //   tags: ['Public health', 'Cross-sectional study'],
  //   period: '2025',
  //   link: { label: 'Read the paper', href: 'https://…' },
  //   pdf: '/research/second-project.pdf',
  // },
]
