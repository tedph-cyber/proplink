import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { Profile } from '@/lib/types'
import styles from '@/styles/admin.module.css'

type SellersSearchParams = {
  type?: string
  q?: string
}

export default async function AdminSellersPage(props: { searchParams?: Promise<SellersSearchParams> }) {
  const searchParams = (await props.searchParams) ?? {}
  const activeType =
    searchParams.type === 'agent' || searchParams.type === 'individual' || searchParams.type === 'developer'
      ? searchParams.type
      : 'all'
  const query = (searchParams.q ?? '').trim().slice(0, 80)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (!profile || profile.role !== 'admin') redirect('/dashboard')

  const [
    { count: totalSellers },
    { count: agentCount },
    { count: individualCount },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'seller').eq('is_deleted', false),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'seller').eq('seller_type', 'agent').eq('is_deleted', false),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'seller').eq('seller_type', 'individual').eq('is_deleted', false),
  ])

  let sellersQuery = supabase
    .from('profiles')
    .select(`*, properties:properties(count)`)
    .eq('role', 'seller')
    .eq('is_deleted', false)

  if (activeType !== 'all') {
    sellersQuery = sellersQuery.eq('seller_type', activeType)
  }

  const safeQuery = query.replace(/[%_,()"]/g, ' ').replace(/\s+/g, ' ').trim()
  if (safeQuery) {
    const pattern = `%${safeQuery}%`
    sellersQuery = sellersQuery.or(
      `username.ilike.${pattern},company_name.ilike.${pattern},whatsapp_number.ilike.${pattern}`
    )
  }

  const { data: sellers } = await sellersQuery.order('created_at', { ascending: false })

  const typedSellers = sellers as (Profile & { properties: { count: number }[] })[] | null

  const tabs = [
    { value: 'all', label: `All (${totalSellers ?? 0})` },
    { value: 'agent', label: `Agents (${agentCount ?? 0})` },
    { value: 'individual', label: `Individuals (${individualCount ?? 0})` },
  ]

  return (
    <div className={styles.pageNarrow}>
      {/* Header */}
      <div className={styles.pageHeaderRow}>
        <div>
          <h1 className={styles.pageTitleLg}>Users</h1>
          <p className={styles.pageSubtitle}>
            Manage registered agents, property owners, and seller accounts.
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className={styles.adminFilterBar}>
        <div className={styles.adminTabs}>
          {tabs.map((tab) => {
            const isActive = activeType === tab.value
            const params = new URLSearchParams()
            if (tab.value !== 'all') params.set('type', tab.value)
            if (query) params.set('q', query)
            const href = `/admin/sellers${params.toString() ? `?${params.toString()}` : ''}`
            return (
              <Link
                key={tab.value}
                href={href}
                className={isActive ? styles.filterChipActive : styles.filterChip}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>

        <form method="get" action="/admin/sellers" className={styles.adminSearchForm}>
          {activeType !== 'all' && <input type="hidden" name="type" value={activeType} />}
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search name, @handle, or phone"
            aria-label="Search sellers"
            className={styles.adminSearchInput}
          />
          <button type="submit" className={styles.adminSearchBtn}>Search</button>
        </form>
      </div>

      {/* Table */}
      {!typedSellers || typedSellers.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyStateTitle}>
            {query ? 'No sellers match your search' : 'No sellers registered yet'}
          </p>
          <p className={styles.emptyStateText}>
            {query
              ? 'Try a different name, handle or phone number.'
              : 'Sellers will appear here after they create an account.'}
          </p>
        </div>
      ) : (
        <div className={styles.tableWrapBorder}>
          <table className={styles.table}>
            <thead>
              <tr className={styles.tableHead}>
                <th className={styles.tableThWide}>Seller</th>
                <th className={styles.tableTh}>Type</th>
                <th className={styles.tableTh}>WhatsApp</th>
                <th className={styles.tableTh}>Listings</th>
                <th className={styles.tableTh}>Joined</th>
                <th className={styles.tableThRightWide}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-surface-2)]">
              {typedSellers.map((seller) => {
                const propertyCount = seller.properties?.[0]?.count || 0
                const displayName = seller.company_name || seller.username || 'Individual seller'

                return (
                  <tr key={seller.id} className={styles.tableRow}>
                    <td className={styles.tableTdWide}>
                      <div className={styles.userBadge}>
                        <div className={styles.userAvatar + ' bg-gradient-to-br from-[var(--color-surface-2)] to-[var(--color-surface)] overflow-hidden'}>
                          {seller.avatar_url ? (
                            <Image src={seller.avatar_url} alt="" width={40} height={40} className="object-cover" />
                          ) : (
                            <span className={styles.userAvatarLetter}>
                              {displayName.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className={styles.userName}>{displayName}</p>
                          <p className={styles.userId}>
                            {seller.username ? `@${seller.username}` : `ID ${seller.id.slice(0, 8)}…`}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={styles.tableTd}>
                      {seller.seller_type === 'agent' ? <span className={styles.sellerTypeAgent}>{seller.seller_type}</span> :
                       seller.seller_type === 'developer' ? <span className={styles.sellerTypeDeveloper}>{seller.seller_type}</span> :
                       <span className={styles.sellerTypeIndividual}>{seller.seller_type || 'individual'}</span>}
                    </td>
                    <td className={styles.tableTd}>
                      <span className={styles.whatsappText}>{seller.whatsapp_number || '—'}</span>
                    </td>
                    <td className={styles.tableTd}>
                      <span className={styles.propertyCountBadge}>
                        <svg className={styles.propertyCountIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        {propertyCount}
                      </span>
                    </td>
                    <td className={styles.tableTd}>
                      <span className={styles.whatsappText}>
                        {new Date(seller.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className={styles.tableTdRightWide}>
                      <Link href={`/admin/sellers/${seller.id}`} className={styles.marketLink}>
                        View →
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className={styles.tableFooter}>
            <p className={styles.tableFooterText}>
              Showing <span className={styles.tableFooterCount}>{typedSellers.length}</span>{' '}
              {typedSellers.length === 1 ? 'seller' : 'sellers'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
