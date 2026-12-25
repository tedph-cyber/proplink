import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import styles from '@/styles/footer.module.css'

export async function Footer() {
  const currentYear = new Date().getFullYear()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const listPropertyHref = user ? '/dashboard/properties/new' : '/register'

  return (
    <footer className={styles.footer}>
      <div className="container-base">
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link href="/" className={styles.footerLogo} aria-label="StrongTower Holdings home">
              <div className={styles.footerLogoName}>
                <span className={styles.footerLogoStrong}>Strong</span>
                <span className={styles.footerLogoTower}>Tower</span>
              </div>
              <span className={styles.footerLogoHoldings}>Holdings</span>
            </Link>
            <p className={styles.footerBlurb}>
              A Nigerian real-estate marketplace connecting buyers directly with property owners.
            </p>
            <p className={styles.footerCopyright}>
              &copy; {currentYear} StrongTower Holdings. All rights reserved.
            </p>
          </div>

          <div className={styles.footerCol}>
            <h4>Marketplace</h4>
            <Link href="/properties" className={styles.footerItem}>
              All properties
            </Link>
            <Link href="/properties?type=house" className={styles.footerItem}>
              Houses
            </Link>
            <Link href="/properties?type=land" className={styles.footerItem}>
              Land &amp; plots
            </Link>
            <Link href="/properties?state=Lagos" className={styles.footerItem}>
              Lagos
            </Link>
            <Link href="/properties?state=FCT" className={styles.footerItem}>
              Abuja (FCT)
            </Link>
          </div>

          <div className={styles.footerCol}>
            <h4>Company</h4>
            <Link href="/about" className={styles.footerItem}>
              About
            </Link>
            <Link href="/how-it-works" className={styles.footerItem}>
              How it works
            </Link>
            <Link href="/why-us" className={styles.footerItem}>
              Why us
            </Link>
            <Link href="/blog" className={styles.footerItem}>
              Journal
            </Link>
            <Link href="/contact" className={styles.footerItem}>
              Contact
            </Link>
          </div>

          <div className={styles.footerCol}>
            <h4>Support &amp; legal</h4>
            <Link href={listPropertyHref} className={styles.footerItem}>
              List a property
            </Link>
            <Link href="/faq" className={styles.footerItem}>
              FAQ
            </Link>
            <Link href="/privacy" className={styles.footerItem}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={styles.footerItem}>
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
