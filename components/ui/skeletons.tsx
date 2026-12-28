import styles from '@/styles/skeletons.module.css'

function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

function Block({ className }: { className?: string }) {
  return <span className={cx(styles.block, className)} aria-hidden="true" />
}

function LoadingStatus({ label }: { label: string }) {
  return <span className={styles.srOnly}>{label}</span>
}

/* ─── Properties listing ─────────────────────── */
export function PropertiesListingSkeleton() {
  return (
    <div className={styles.listingPage} role="status" aria-live="polite" aria-busy="true">
      <LoadingStatus label="Loading properties" />
      <div className={styles.listingHeadWrap} aria-hidden="true">
        <div className={styles.listingHead}>
          <div className={styles.listingHeadLeft}>
            <Block className={styles.listingEyebrow} />
            <Block className={styles.listingTitle} />
          </div>
          <Block className={styles.listingCount} />
        </div>
      </div>

      <div className={styles.listingToolbar} aria-hidden="true">
        <div className={styles.listingToolbarInner}>
          <div className={styles.listingSearchRow}>
            <Block className={styles.listingSearchBox} />
            <Block className={styles.listingStateBox} />
          </div>
          <div className={styles.listingChips}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Block key={i} className={styles.listingChip} />
            ))}
          </div>
          <Block className={styles.listingSort} />
        </div>
      </div>

      <div className={styles.listingBody} aria-hidden="true">
        <div className={styles.listingGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.listingCard}>
              <Block className={styles.listingCardImage} />
              <div className={styles.listingCardBody}>
                <Block className={styles.listingCardTitle} />
                <Block className={styles.listingCardLocation} />
                <Block className={styles.listingCardPrice} />
                <Block className={styles.listingCardButton} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Property detail ────────────────────────── */
export function PropertyDetailSkeleton() {
  return (
    <div className={styles.detailPage} role="status" aria-live="polite" aria-busy="true">
      <LoadingStatus label="Loading property" />
      <div className={styles.detailWrap} aria-hidden="true">
        <div className={styles.detailTopBar}>
          <Block className={styles.detailPill} />
          <Block className={styles.detailPillSm} />
        </div>

        <Block className={styles.detailGallery} />
        <div className={styles.detailThumbs}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Block key={i} className={styles.detailThumb} />
          ))}
        </div>

        <div className={styles.detailLayout}>
          <div className={styles.detailMain}>
            <Block className={styles.detailTag} />
            <Block className={styles.detailTitleLg} />
            <Block className={styles.detailTitleMd} />
            <Block className={styles.detailLocation} />
            <Block className={styles.detailPriceLabel} />
            <Block className={styles.detailPrice} />
            <div className={styles.detailFacts}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className={styles.detailFact}>
                  <Block className={styles.detailFactIcon} />
                  <Block className={styles.detailFactValue} />
                  <Block className={styles.detailFactLabel} />
                </div>
              ))}
            </div>
            <Block className={styles.detailSectionTitle} />
            <Block className={styles.detailLine} />
            <Block className={styles.detailLine} />
            <Block className={styles.detailLineShort} />
            <Block className={styles.detailSectionTitle} />
            <Block className={styles.detailAmenityGrid} />
          </div>

          <aside className={styles.detailSidebar}>
            <div className={styles.detailSidebarCard}>
              <div className={styles.detailOwnerRow}>
                <Block className={styles.detailAvatar} />
                <div className={styles.detailOwnerLines}>
                  <Block className={styles.detailOwnerName} />
                  <Block className={styles.detailOwnerMeta} />
                </div>
              </div>
              <Block className={styles.detailContactBtn} />
              <Block className={styles.detailContactBtnSecondary} />
              <Block className={styles.detailSafeBox} />
            </div>
          </aside>
        </div>

        <div className={styles.detailSimilar}>
          <Block className={styles.detailSimilarTitle} />
          <div className={styles.detailSimilarGrid}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={styles.detailSimilarCard}>
                <Block className={styles.detailSimilarImage} />
                <div className={styles.detailSimilarBody}>
                  <Block className={styles.detailSimilarTitleLine} />
                  <Block className={styles.detailSimilarMeta} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Journal listing ────────────────────────── */
export function JournalSkeleton() {
  return (
    <div className={styles.journalPage} role="status" aria-live="polite" aria-busy="true">
      <LoadingStatus label="Loading journal" />
      <header className={styles.journalMasthead} aria-hidden="true">
        <div className={styles.journalMastheadInner}>
          <div className={styles.journalRule} />
          <div className={styles.journalMastheadTop}>
            <Block className={styles.journalKicker} />
            <Block className={styles.journalIssue} />
          </div>
          <Block className={styles.journalTitle} />
          <Block className={styles.journalStand} />
          <Block className={styles.journalStandShort} />
        </div>
      </header>

      <div className={styles.journalRail} aria-hidden="true">
        <div className={styles.journalRailInner}>
          {Array.from({ length: 7 }).map((_, i) => (
            <Block key={i} className={styles.journalChip} />
          ))}
        </div>
      </div>

      <div className={styles.journalWrap} aria-hidden="true">
        <div className={styles.journalLead}>
          <Block className={styles.journalLeadMedia} />
          <div className={styles.journalLeadBody}>
            <Block className={styles.journalEyebrow} />
            <Block className={styles.journalLeadTitle1} />
            <Block className={styles.journalLeadTitle2} />
            <Block className={styles.journalLeadTitle3} />
            <Block className={styles.journalLeadExcerpt} />
            <Block className={styles.journalLeadExcerptShort} />
            <Block className={styles.journalMeta} />
            <Block className={styles.journalReadLink} />
          </div>
        </div>

        <div className={styles.journalGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.journalCard}>
              <Block className={styles.journalCardImage} />
              <div className={styles.journalCardBody}>
                <Block className={styles.journalCardCat} />
                <Block className={styles.journalCardTitle} />
                <Block className={styles.journalCardTitleShort} />
                <Block className={styles.journalCardExcerpt} />
                <Block className={styles.journalCardExcerptShort} />
                <Block className={styles.journalCardFoot} />
              </div>
            </div>
          ))}
        </div>

        <Block className={styles.journalNewsletter} />
      </div>
    </div>
  )
}

/* ─── Journal article ────────────────────────── */
export function JournalArticleSkeleton() {
  return (
    <div className={styles.articlePage} role="status" aria-live="polite" aria-busy="true">
      <LoadingStatus label="Loading article" />
      <div className={styles.articleWrap} aria-hidden="true">
        <Block className={styles.articleBack} />
        <div className={styles.articleHead}>
          <Block className={styles.articleEyebrow} />
          <Block className={styles.articleTitleLg} />
          <Block className={styles.articleTitleMd} />
          <Block className={styles.articleStand} />
          <Block className={styles.articleStandShort} />
          <Block className={styles.articleMeta} />
        </div>

        <Block className={styles.articleCover} />

        <div className={styles.articleLayout}>
          <div className={styles.articleShareRail}>
            <Block className={styles.articleShareBtn} />
            <Block className={styles.articleShareBtn} />
            <Block className={styles.articleShareBtn} />
          </div>
          <div className={styles.articleBody}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Block key={i} className={i === 5 ? styles.articleLineShort : styles.articleLine} />
            ))}
            <Block className={styles.articleSubhead} />
            {Array.from({ length: 5 }).map((_, i) => (
              <Block key={`s-${i}`} className={i === 4 ? styles.articleLineShort : styles.articleLine} />
            ))}
            <Block className={styles.articleSubhead} />
            {Array.from({ length: 4 }).map((_, i) => (
              <Block key={`t-${i}`} className={i === 3 ? styles.articleLineShort : styles.articleLine} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Admin / dashboard page ─────────────────── */
export function AdminPageSkeleton({ variant = 'admin' }: { variant?: 'admin' | 'dashboard' }) {
  return (
    <div className={styles.adminPage} role="status" aria-live="polite" aria-busy="true">
      <LoadingStatus label="Loading page" />
      {variant === 'dashboard' && <Block className={styles.dashHero} />}

      <div className={styles.adminHeader} aria-hidden="true">
        <div className={styles.adminHeaderLeft}>
          <Block className={styles.adminTitle} />
          <Block className={styles.adminSubtitle} />
        </div>
      </div>

      <div className={styles.adminStats} aria-hidden="true">
        {Array.from({ length: variant === 'dashboard' ? 4 : 3 }).map((_, i) => (
          <div key={i} className={styles.adminStat}>
            <Block className={styles.adminStatLabel} />
            <Block className={styles.adminStatValue} />
          </div>
        ))}
      </div>

      {variant === 'dashboard' && (
        <div className={styles.dashQuickGrid} aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <Block key={i} className={styles.dashQuickCard} />
          ))}
        </div>
      )}

      <div className={styles.adminTable} aria-hidden="true">
        <div className={`${styles.adminTableRow} ${styles.adminTableHead}`}>
          <Block className={styles.adminCellShort} />
          <Block className={styles.adminCellShort} />
          <Block className={styles.adminCellShort} />
          <Block className={styles.adminCellShort} />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.adminTableRow}>
            <Block className={styles.adminCell} />
            <Block className={styles.adminPill} />
            <Block className={styles.adminPill} />
            <Block className={styles.adminCellShort} />
          </div>
        ))}
      </div>
    </div>
  )
}
