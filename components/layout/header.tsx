import Link from 'next/link'
import { User as UserIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { UserMenu } from './user-menu'
import { MobileNav } from './mobile-nav'
import { HeaderShell } from './header-shell'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import styles from '@/styles/header.module.css'

export async function Header() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isAdmin = false
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .eq('is_deleted', false)
      .single()
    isAdmin = profile?.role === 'admin'
  }

  return (
    <HeaderShell>
      <div className={`container-base ${styles.inner}`}>
        <div className={styles.left}>
          <MobileNav user={user} isAdmin={isAdmin} />

          <Link href="/" className={styles.logoLink} aria-label="StrongTower Holdings home">
            <div className={styles.logoName}>
              <span className={styles.logoStrong}>Strong</span>
              <span className={styles.logoTower}>Tower</span>
            </div>
            <span className={styles.logoHoldings}>Holdings</span>
          </Link>
        </div>

        <nav className={styles.nav} aria-label="Primary">
          <Link href="/properties" className={styles.navLink}>
            Properties
          </Link>
          <Link href="/#states" className={styles.navLink}>
            States
          </Link>
          <Link href="/blog" className={styles.navLink}>
            Journal
          </Link>
          <Link href="/about" className={styles.navLink}>
            About
          </Link>
          {isAdmin && (
            <Link href="/admin" className={styles.navLinkAccent}>
              Admin
            </Link>
          )}
        </nav>

        <div className={styles.navActions}>
          <ThemeToggle />
          {user ? (
            <div className={styles.desktopAccount}>
              <UserMenu user={user} />
            </div>
          ) : (
            <>
              <Link href="/login" className={styles.loginLink}>
                <UserIcon className="w-4 h-4" />
                Log in
              </Link>
              <Link href="/register" className={styles.ctaButton}>
                List Property
              </Link>
            </>
          )}
        </div>
      </div>
    </HeaderShell>
  )
}
