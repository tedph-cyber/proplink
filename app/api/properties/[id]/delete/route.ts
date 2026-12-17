import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { canManageProperty } from '@/lib/server/access'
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

    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id, seller_id, is_deleted')
      .eq('id', id)
      .single()

    if (propertyError || !property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 })
    }

    if (!canManageProperty({ id: user.id, role: profile?.role }, property.seller_id)) {
      return NextResponse.json({ error: 'Property not found or unauthorized' }, { status: 404 })
    }

    if (property.is_deleted) {
      return NextResponse.json({ success: true })
    }

    // Soft delete only: never remove rows or storage files.
    // Hide media first while the seller can still see the property under RLS.
    const { error: mediaError } = await supabase
      .from('property_media')
      .update(softDeletePayload())
      .eq('property_id', id)
      .eq('is_deleted', false)

    if (mediaError) {
      return NextResponse.json({ error: mediaError.message }, { status: 500 })
    }

    const { error: updateError } = await supabase
      .from('properties')
      .update({ ...softDeletePayload(), status: 'inactive' })
      .eq('id', id)
      .select('id')
      .single()

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete property'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
