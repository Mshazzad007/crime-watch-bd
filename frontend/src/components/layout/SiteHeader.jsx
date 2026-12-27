import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

const navClass = ({ isActive }) =>
  `nav-link${isActive ? ' nav-link-active' : ''}`

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
        <div className="shell-container header-inner">
          <Link className="brand" to="/" onClick={closeMenu}>
            <span className="brand-mark">
              <img
                src="/logo-icon.png?v=2"
                alt="Crime Watch BD লোগো"
                width={42}
                height={42}
                className="brand-logo-img"
              />
            </span>
            <span className="brand-copy">
              <strong>Crime Watch BD</strong>
              <small>জনস্বার্থে তথ্য ও জবাবদিহি</small>
            </span>
          </Link>

          <nav
            id="primary-navigation"
            className={`primary-nav${menuOpen ? ' primary-nav-open' : ''}`}
            aria-label="প্রধান মেনু"
          >
            <NavLink to="/" end className={navClass} onClick={closeMenu}>
              হোম
            </NavLink>
            <NavLink to="/reports" className={navClass} onClick={closeMenu}>
              প্রকাশিত সিদ্ধান্ত
            </NavLink>
            <NavLink to="/emergency" className={navClass} onClick={closeMenu}>
              জরুরি সেবা
            </NavLink>
            <NavLink to="/how-it-works" className={navClass} onClick={closeMenu}>
              কার্যপ্রণালি
            </NavLink>
            <NavLink to="/privacy" className={navClass} onClick={closeMenu}>
              গোপনীয়তা
            </NavLink>

            <Link className="mobile-submit-link" to="/submit" onClick={closeMenu}>
              অভিযোগ জানান <ArrowUpRight size={16} />
            </Link>
          </nav>

          <Link className="header-cta" to="/submit">
            অভিযোগ জানান <ArrowUpRight size={16} />
          </Link>

          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>
  )
}