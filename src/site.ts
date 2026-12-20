// One place for the identity every page shares. The same Person is declared
// on gregtew.com; ga2.io pages point at it as their author.
export const SITE = {
  name: 'ga2.io',
  url: 'https://ga2.io',
  description:
    'Technical projects, build notes and security research by Greg Tew: a portfolio and lab notebook.',
  author: {
    name: 'Greg Tew',
    url: 'https://gregtew.com/',
    id: 'https://gregtew.com/#person',
  },
  links: {
    hub: 'https://gregtew.com/',
    business: 'https://magicbeardcreative.com/',
    github: 'https://github.com/gregtew',
  },
  // ga2.io sends and receives no mail (null MX), so reports go through GitHub's
  // private vulnerability reporting.
  securityReport: 'https://github.com/gregtew/ga2-io/security/advisories/new',
} as const;

export const NAV = [
  { href: '/projects/', label: 'Projects' },
  { href: '/notes/', label: 'Notes' },
  { href: '/security/', label: 'Security' },
  { href: '/reference/', label: 'Reference' },
  { href: '/tools/', label: 'Tools' },
  { href: '/archive/', label: 'Archive' },
] as const;
