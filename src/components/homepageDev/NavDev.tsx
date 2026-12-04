const navLinks = [
  {
    name: 'Github',
    link: 'https://github.com/kuki1029'
  },
  {
    name: 'Linkedin',
    link: 'https://www.linkedin.com/in/kunal-varkekar/'
  },
  {
    name: 'Twitter',
    link: 'https://x.com/kuki1243'
  },
  {
    name: 'Email',
    link: 'mailto:pvarkeka@uwaterloo.ca'
  }
]

export const NavDev = ({ activePath = '/' }: { activePath?: string }) => {
  return (
    <nav
      aria-label="Main navigation"
      className="flex flex-col font-geistmono text-white"
    >
      <a
        className="opacity-50 hover:opacity-100"
        href={activePath.startsWith('/blog') ? '/' : '/blog/'}
      >
        {activePath.startsWith('/blog') ? 'Portfolio' : 'Blog'}
      </a>
      {navLinks.map((nav) => (
        <a
          key={nav.name}
          className="opacity-50 hover:opacity-100"
          target="_blank"
          rel="noopener noreferrer"
          href={nav.link}
        >
          {nav.name}
        </a>
      ))}
    </nav>
  )
}
