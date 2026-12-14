const SUPABASE_URL = 'https://irjigfptbybenmgzroal.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyamlnZnB0YnliZW5tZ3pyb2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg4NDU0OTYsImV4cCI6MjEwNDQyMTQ5Nn0.qnYnZ2R5UqRbbRhvPulOpbo_7s02vhj2Lms3VIiMNvo';
const TABLE_ENDPOINT = `${SUPABASE_URL}/rest/v1/meow_portal_state`;

let pushTimer = null;

export async function pullPortalStateFromSupabase() {
  try {
    const res = await fetch(`${TABLE_ENDPOINT}?id=eq.main&select=data,updated_at`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      },
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0 && rows[0]?.data && Object.keys(rows[0].data).length > 0) {
      return rows[0].data;
    }
    return null;
  } catch {
    return null;
  }
}

export function pushPortalStateToSupabase(data) {
  if (!data) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    try {
      await fetch(`${TABLE_ENDPOINT}?on_conflict=id`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({
          id: 'main',
          data,
          updated_at: new Date().toISOString()
        })
      });
    } catch {
      // fallback to localStorage if offline
    }
  }, 250);
}
