/**
 * Skills, grouped by discipline. Rendered as animated tag chips — no
 * percentage bars, because a skill is not a progress bar.
 */

export interface Skill {
  label: string
  /** Optional tools shown as small mono chips under the label. */
  tools?: string[]
}

export interface SkillGroup {
  id: 'medical' | 'creative' | 'other'
  title: string
  caption: string
  icon: 'stethoscope' | 'camera' | 'sparkles'
  skills: Skill[]
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'medical',
    title: 'Medical',
    caption: 'Clinical practice and inquiry',
    icon: 'stethoscope',
    skills: [
      { label: 'Clinical Reasoning' },
      { label: 'Patient Communication' },
      { label: 'History & Physical Examination' },
      { label: 'Investigation Interpretation' },
      { label: 'Procedural Skills' },
      { label: 'Multidisciplinary Teamwork' },
      { label: 'Medical Ethics & Leadership' },
    ],
  },
  {
    id: 'creative',
    title: 'Photography & Creative',
    caption: 'From the frame to the final cut',
    icon: 'camera',
    skills: [
      { label: 'Visual Storytelling' },
      { label: 'Documentary Photography' },
      { label: 'Post-processing', tools: ['Adobe Lightroom', 'Adobe Photoshop'] },
      { label: 'Video Production & Editing', tools: ['DaVinci Resolve', 'Adobe Premiere Pro'] },
      { label: 'Graphic Design' },
    ],
  },
  {
    id: 'other',
    title: 'Other',
    caption: 'Tools that support the work',
    icon: 'sparkles',
    skills: [{ label: 'Prompt Engineering' }, { label: 'Microsoft Office Suite' }, { label: 'Google Workspace' }],
  },
]
