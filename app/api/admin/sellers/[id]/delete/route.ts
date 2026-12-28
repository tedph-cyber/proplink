import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isAdminRole } from '@/lib/server/access'
import { softDeletePayload } from '@/lib/server/soft-delete'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!isAdminRole(profile?.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (id === user.id) {
      return NextResponse.json({ error: 'You cannot delete your own admin account' }, { status: 400 })
    }

    const { data: seller } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', id)
      .eq('is_deleted', false)
      .single()

    if (!seller) {
      return NextResponse.json({ error: 'Seller not found' }, { status: 404 })
    }

    // Soft delete the profile only. The auth user and storage files stay for audit.
    const { data: deletedProfile, error } = await supabase
      .from('profiles')
      .update(softDeletePayload())
      .eq('id', id)
      .eq('is_deleted', false)
      .select('id')
      .single()

    if (error || !deletedProfile) {
      return NextResponse.json(
        { error: error?.message || 'Failed to delete seller' },
        { status: 500 }
      )
    }

    const { data: properties } = await supabase
      .from('properties')
      .select('id')
      .eq('seller_id', id)
      .eq('is_deleted', false)

    const propertyIds = (properties ?? []).map(p => p.id)

    await supabase
      .from('properties')
      .update({ ...softDeletePayload(), status: 'inactive' })
      .eq('seller_id', id)
      .eq('is_deleted', false)

    if (propertyIds.length > 0) {
      await supabase
        .from('property_media')
        .update(softDeletePayload())
        .in('property_id', propertyIds)
        .eq('is_deleted', false)
    }

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete seller'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
