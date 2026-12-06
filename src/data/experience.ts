/**
 * Experience and education entries for the timeline.
 * Add a new object to either array; the timeline lays itself out.
 */

export interface TimelineEntry {
  id: string
  role: string
  organisation: string
  location?: string
  period: string
  /** Highlights the entry as current (pulsing marker + badge). */
  current?: boolean
  description?: string
  highlights?: string[]
}

export const EXPERIENCE: TimelineEntry[] = [
  {
    id: 'intern',
    role: 'Intern Doctor',
    organisation: 'Sylhet M.A.G. Osmani Medical College Hospital',
    location: 'Sylhet',
    period: 'Current',
    current: true,
    description:
      'Rotating through the core clinical departments of a tertiary teaching hospital — assessing patients, documenting care, and learning the discipline of bedside communication under supervision.',
  },
  {
    id: 'freelance',
    role: 'Freelance Photographer',
    organisation: 'Bangladesh',
    period: '04/2015 – Present',
    current: true,
    description:
      'Documentary photography for individuals, organisations and publications — eleven years of commissioned and personal work across the country.',
  },
  {
    id: 'rcpc-vp',
    role: 'Vice President',
    organisation: 'Rajuk College Photography Club',
    location: 'Dhaka',
    period: '2019 – 2020',
    description: 'Organised the National Photography Competition & Exhibition (NPCE) 2019.',
  },
  {
    id: 'kres',
    role: 'Student Coordinator',
    organisation: 'KRES Science Club',
    location: 'Gazipur',
    period: '01/2016 – 11/2016',
    description: 'Coordinated science activities, workshops and events for fellow students.',
  },
]

export const EDUCATION: TimelineEntry[] = [
  {
    id: 'mbbs',
    role: 'Bachelor of Medicine and Surgery (MBBS)',
    organisation: 'Sylhet M.A.G. Osmani Medical College',
    location: 'Sylhet',
    period: '08/2021 – 11/2026',
  },
  {
    id: 'hsc',
    role: 'Higher Secondary Certificate (HSC), Science',
    organisation: 'RAJUK Uttara Model College',
    location: 'Dhaka',
    period: '2018 – 2020',
  },
  {
    id: 'ssc',
    role: 'Secondary School Certificate (SSC), Science',
    organisation: 'Milestone College',
    location: 'Dhaka',
    period: '2017 – 2018',
  },
]
