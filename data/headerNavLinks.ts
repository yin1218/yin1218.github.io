import { showAbout, showBlog } from './siteFeatures'

const headerNavLinks = [
  { href: '/', title: 'Home' },
  { href: '/publications', title: 'Publications' },
  { href: '/projects', title: 'Projects' },
  ...(showBlog ? [{ href: '/blog', title: 'Blog' }] : []),
  ...(showAbout ? [{ href: '/about', title: 'About' }] : []),
  { href: '/resume', title: 'CV' },
  { href: '/misc', title: 'Misc.' },
]

export default headerNavLinks
