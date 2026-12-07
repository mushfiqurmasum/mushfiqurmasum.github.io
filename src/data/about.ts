/**
 * About section copy, quick facts and the animated counters.
 */

export interface QuickFact {
  label: string
  value: string
}

export interface Stat {
  id: string
  /** Final number the counter animates to. */
  value: number
  suffix?: string
  label: string
  /** Screen-reader description of the whole stat. */
  srLabel: string
}

export const ABOUT = {
  eyebrow: 'About',
  title: 'Two crafts, one way of looking.',
  paragraphs: [
    'Mushfiqur Masum is currently an intern doctor at Sylhet M.A.G. Osmani Medical College Hospital, with a growing interest in medical research, where careful observation is part of the job.',
    'Since 2015 he has spent his off-hours photographing people, streets and events across Bangladesh, building a body of documentary work that has been exhibited at seventeen national and international shows and published in outlets including Teen Vogue and The Daily Star.',
    'He believes a good clinical history and a good photograph both begin with listening.',
  ],
  facts: [
    { label: 'Based in', value: 'Sylhet, Bangladesh' },
    { label: 'Role', value: 'Intern Doctor, SOMCH' },
    { label: 'Photographing since', value: '2015' },
    { label: 'Focus', value: 'Documentary photography' },
  ] satisfies QuickFact[],
}

/** Years behind the lens is derived from the current year so it never goes stale. */
const yearsOfPhotography = new Date().getFullYear() - 2015

export const STATS: Stat[] = [
  {
    id: 'years',
    value: yearsOfPhotography,
    label: 'Years behind the lens',
    srLabel: `${yearsOfPhotography} years behind the lens, photographing since 2015`,
  },
  { id: 'exhibitions', value: 17, label: 'Exhibitions', srLabel: '17 exhibitions' },
  { id: 'publications', value: 3, label: 'Publications', srLabel: '3 publications' },
  { id: 'award', value: 1, label: 'National award', srLabel: '1 national award' },
]
