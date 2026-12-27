import { AlertTriangle } from 'lucide-react'
import { isSupabaseConfigured } from '../../services/supabaseClient.js'

export default function SupabaseConfigBanner({ compact = false }) {
  if (isSupabaseConfigured) return null

  return (
    <div
      className={`supabase-config-banner${compact ? ' is-compact' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="supabase-config-icon">
        <AlertTriangle size={18} aria-hidden="true" />
      </div>
      <div className="supabase-config-copy">
        <strong>Supabase ব্যাকএন্ড কনফিগার করা হয়নি</strong>
        <p>
          <code>frontend/.env</code> ফাইলে <code>VITE_SUPABASE_URL</code> এবং{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> যুক্ত না করা পর্যন্ত লাইভ ডাটাবেস, প্রমাণ আপলোড ও
          অ্যাডমিন লগইন সক্রিয় হবে না। বর্তমানে ইন্টারফেসটি নিরাপদ অফলাইন মোডে চলছে।
        </p>
      </div>
    </div>
  )
}
