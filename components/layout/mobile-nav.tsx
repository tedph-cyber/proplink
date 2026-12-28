'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import styles from '@/styles/header.module.css'
import {
  Menu,
  X,
  LogOut,
  LogIn,
  MessageCircle,
  LayoutDashboard,
  Shield,
  Home,
  Building2,
  Map as MapIcon,
  MapPin,
  BookOpen,
  Compass,
  Info,
  HelpCircle,
} from 'lucide-react'

interface MobileNavProps {
  user: User | null
  isAdmin: boolean
}

const PRIMARY_LINKS = [
  { href: '/properties', label: 'Properties', icon: Building2 },
  { href: '/properties?type=house', label: 'Houses', icon: Home },
  { href: '/properties?type=land', label: 'Land & plots', icon: MapIcon },
  { href: '/#states', label: 'States', icon: MapPin },
  { href: '/blog', label: 'Journal', icon: BookOpen },
  { href: '/how-it-works', label: 'How it works', icon: Compass },
  { href: '/about', label: 'About', icon: Info },
  { href: '/faq', label: 'FAQ', icon: HelpCircle },
]

export function MobileNav({ user, isAdmin }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const openMenu = () => setIsOpen(true)
  const closeMenu = () => setIsOpen(false)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMenu() }
      window.addEventListener('keydown', handler)
      return () => {
        document.body.style.overflow = ''
        window.removeEventListener('keydown', handler)
      }
    }
  }, [isOpen])

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    if (href.includes('#') || href.includes('?')) return false
    if (href === '/properties') return pathname === '/properties'
    return pathname.startsWith(href)
  }

  const linkClass = (href: string) =>
    `${styles.mobileNavItem}${isActive(href) ? ` ${styles.mobileNavItemActive}` : ''}`

  return (
    <>
      <button
        type="button"
        onClick={openMenu}
        className={styles.mobileHamburger}
        aria-label="Open menu"
        aria-expanded={isOpen}
      >
        <Menu className="h-5 w-5" />
      </button>

      {isOpen && (
        <>
          <div className={styles.scrim} onClick={closeMenu} />
          <aside
            className={`${styles.mobileMenu} ${styles.mobileMenuOpen}`}
            aria-label="Site navigation"
          >
            <div className={styles.mobileMenuInner}>
              <div className={styles.mobileMenuHead}>
                <span className={styles.mobileMenuBrand}>StrongTower Holdings</span>
                <button
                  type="button"
                  onClick={closeMenu}
                  className={styles.mobileHamburger}
                  aria-label="Close menu"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <nav className={styles.mobileLinks}>
                {PRIMARY_LINKS.map(({ href, label, icon: Icon }, i) => (
                  <Link
                    key={href}
                    href={href}
                    className={linkClass(href)}
                    onClick={closeMenu}
                    style={{ animationDelay: `${i * 0.04}s` }}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </Link>
                ))}

                {user && (
                  <Link
                    href="/dashboard"
                    className={linkClass('/dashboard')}
                    onClick={closeMenu}
                    style={{ animationDelay: '0.32s' }}
                  >
                    <LayoutDashboard size={18} aria-hidden="true" />
                    Dashboard
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    href="/admin"
                    className={linkClass('/admin')}
                    onClick={closeMenu}
                    style={{ animationDelay: '0.36s' }}
                  >
                    <Shield size={18} aria-hidden="true" />
                    Admin
                  </Link>
                )}
              </nav>

              <div className={styles.mobileMenuFoot}>
                <Link
                  href={user ? '/dashboard/properties/new' : '/register'}
                  className={styles.mobileCta}
                  onClick={closeMenu}
                >
                  List a property
                </Link>

                {user ? (
                  <button
                    type="button"
                    onClick={async () => {
                      closeMenu()
                      const supabase = createClient()
                      await supabase.auth.signOut()
                      router.push('/')
                      router.refresh()
                    }}
                    className={styles.mobileLogInLink}
                  >
                    <LogOut size={15} aria-hidden="true" />
                    Sign out
                  </button>
                ) : (
                  <Link href="/login" className={styles.mobileLogInLink} onClick={closeMenu}>
                    <LogIn size={15} aria-hidden="true" />
                    Log in
                  </Link>
                )}

                <a
                  href="https://wa.me/2347035209012"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mobileWhatsApp}
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  Chat on WhatsApp
                </a>

                <div className={styles.mobileContact}>
                  strongtowerholdingsglobal@gmail.com · Lagos · Abuja · Port Harcourt
                </div>
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  )
}
