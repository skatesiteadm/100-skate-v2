// Acesso mínimo ao Supabase pela REST (PostgREST), só no servidor.
// Sem dependência nova: usa fetch.

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY

export function supabaseConfigured(): boolean {
  return Boolean(url && key)
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = {
    apikey: key as string,
    'Content-Type': 'application/json',
    ...extra,
  }
  // Chave antiga (service_role) é um JWT e também vai no Authorization.
  // As chaves novas (sb_secret_...) vão só no apikey.
  if (key && key.startsWith('eyJ')) h.Authorization = `Bearer ${key}`
  return h
}

export async function supabaseInsert(table: string, row: Record<string, unknown>): Promise<void> {
  if (!supabaseConfigured()) throw new Error('Supabase não configurado')
  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: 'POST',
    headers: headers({ Prefer: 'return=minimal' }),
    body: JSON.stringify(row),
  })
  if (!res.ok) {
    throw new Error(`Supabase insert ${table}: ${res.status}`)
  }
}

export async function supabasePing(table: string): Promise<number> {
  if (!supabaseConfigured()) throw new Error('Supabase não configurado')
  const res = await fetch(`${url}/rest/v1/${table}?select=id&limit=1`, {
    headers: headers(),
  })
  return res.status
}
