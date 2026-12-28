import { Metadata } from "next";
import Link from "next/link";
import styles from "@/styles/auth.module.css";

export const metadata: Metadata = {
  robots: { index: false },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={styles.authPage}>
      <div className={styles.glowTop} aria-hidden="true" />
      <div className={styles.glowBottom} aria-hidden="true" />

      <div className={styles.authMain}>
        <div className={styles.authContainer}>
          <Link href="/" className={styles.backLink}>
            <svg className={styles.backLinkIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
          {children}
        </div>
      </div>
    </div>
  )
}
