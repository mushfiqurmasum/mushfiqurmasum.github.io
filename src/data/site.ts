/**
 * Site-wide configuration: identity, contact details, social links and the
 * ordered list of sections. Edit here, not in the components.
 */

export type SectionId =
  | 'home'
  | 'about'
  | 'experience'
  | 'skills'
  | 'photography'
  | 'research'
  | 'contact'
  /** Reserved for future sections — see `SECTIONS` below. */
  | 'services'
  | 'blog'

export interface SectionConfig {
  id: SectionId
  /** Text shown in the navigation bar. */
  label: string
  /** Show in the navigation bar (home is reached via the logo as well). */
  nav: boolean
  /** Flip to true once the section component is registered in App.tsx. */
  enabled: boolean
}

export const SITE = {
  name: 'Mushfiqur Masum',
  /** Shown as "First / Last" on two lines in the hero. */
  nameParts: ['Mushfiqur', 'Masum'] as const,
  /** Tagline shown in the hero and the footer — edit this one line to reword it. */
  tagline: 'A physician by profession. A photographer by passion.',
  /** Cycled by the hero typewriter. */
  roles: ['Physician', 'Photographer', 'Visual Storyteller', 'Medical Researcher'],
  location: 'Sylhet, Bangladesh',
  coordinates: '24.8949° N · 91.8687° E',
  /** Replace with the preferred public address. */
  email: 'mushfiq.somc59@gmail.com',
  /**
   * EmailJS credentials for the contact form. The public key is meant to be
   * used in the browser — EmailJS only allows sending from your own account's
   * service and template. Template variables sent: from_name, name, email,
   * reply_to, message, subject, to_name, to_email.
   */
  emailjs: {
    serviceId: 'service_c89vxej',
    templateId: 'template_d0gjq8j',
    publicKey: 'M1r51CaGwiFobRv9D',
  },
  /** Brand mark shown in the navigation bar (white monogram on transparent). */
  logo: '/logo.png',
  /** Full portrait used in the social preview card. Drop a new file at public/profile.jpg. */
  portrait: '/profile.jpg',
  /**
   * Hero portrait: a 3:4 crop of the same photo with the foliage above the head
   * cut away, so the subject sits centred in the hero frame.
   */
  portraitHero: '/profile-hero.jpg',
  /** Square portrait shown in the circular mask of the About section. */
  portraitAbout: '/profile-about.jpg',
  portraitAlt:
    'Portrait of Mushfiqur Masum in a black t-shirt with a camera hanging around his neck, standing in front of green foliage',
  portraitAboutAlt: 'Black-and-white portrait of Mushfiqur Masum in a suit and tie against a teal background',
  currentRole: 'Intern Doctor',
  currentOrg: 'Sylhet M.A.G. Osmani Medical College Hospital',
  currentOrgShort: 'SOMCH',
  photographySince: 2015,
} as const

export type SocialId = 'linkedin' | 'instagram' | 'facebook' | 'youtube' | 'flickr'

export interface SocialLink {
  id: SocialId
  label: string
  handle: string
  /** PLACEHOLDER URLs — swap for the real profile links. */
  href: string
}

export const SOCIALS: SocialLink[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/mushfiqurmasum',
    href: 'https://www.linkedin.com/in/mushfiqurmasum',
  },
  { id: 'instagram', label: 'Instagram', handle: '@mushfiqurmasum', href: 'https://www.instagram.com/mushfiqurmasum/' },
  { id: 'facebook', label: 'Facebook', handle: '/mushi.masu', href: 'https://www.facebook.com/mushi.masu/' },
  { id: 'youtube', label: 'YouTube', handle: '@mushfiqur_masum', href: 'https://www.youtube.com/@mushfiqur_masum' },
  { id: 'flickr', label: 'Flickr', handle: 'mushfiqurmasum', href: 'https://www.flickr.com/photos/mushfiqurmasum' },
]

/**
 * Section order. The page renders exactly the enabled entries that also have a
 * component registered in `src/sections/registry.ts`, so adding a section is:
 *   1. create `src/sections/Services.tsx`,
 *   2. register it in the registry,
 *   3. flip `enabled` here.
 * Nothing else in the layout needs to change.
 */
export const SECTIONS: SectionConfig[] = [
  { id: 'home', label: 'Home', nav: true, enabled: true },
  { id: 'about', label: 'About', nav: true, enabled: true },
  { id: 'experience', label: 'Experience', nav: true, enabled: true },
  { id: 'research', label: 'Research', nav: true, enabled: true },
  { id: 'skills', label: 'Skills', nav: true, enabled: true },
  { id: 'photography', label: 'Photography', nav: true, enabled: true },
  { id: 'contact', label: 'Contact', nav: true, enabled: true },
  // { id: 'services', label: 'Services', nav: true, enabled: false },
  // { id: 'blog', label: 'Case Notes', nav: true, enabled: false },
]

export const NAV_SECTIONS = SECTIONS.filter((section) => section.nav && section.enabled)
