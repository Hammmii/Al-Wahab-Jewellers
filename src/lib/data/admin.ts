import { getAdminUser } from '@/lib/auth/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/configured'

/**
 * Admin dashboard stats. Uses the service-role client (server-only) to count
 * rows across tables. Unavailable counts stay distinct from confirmed zeroes.
 */
export async function getAdminStats() {
  const empty = {
    products: null,
    pendingOrders: null,
    newCustomDesigns: null,
    newContacts: null,
  }
  if (!isSupabaseConfigured() || !(await getAdminUser())?.isAdmin) return empty
  const supabase = createAdminClient()
  if (!supabase) return empty

  const [products, orders, custom, contact] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase
      .from('custom_design_requests')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new'),
    supabase.from('contact_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
  ])

  if (products.error) console.error('[admin:getAdminStats] products count failed:', products.error.message)
  if (orders.error) console.error('[admin:getAdminStats] orders count failed:', orders.error.message)
  if (custom.error) console.error('[admin:getAdminStats] custom count failed:', custom.error.message)
  if (contact.error) console.error('[admin:getAdminStats] contact count failed:', contact.error.message)

  return {
    products: products.count,
    pendingOrders: orders.count,
    newCustomDesigns: custom.count,
    newContacts: contact.count,
  }
}
