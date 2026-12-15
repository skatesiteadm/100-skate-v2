import type { NextApiRequest, NextApiResponse } from 'next'
import { supabaseConfigured, supabaseInsert } from 'lib/supabaseRest'

const TIPOS = new Set(['contato', 'newsletter'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Limite simples por IP, por instância: 5 envios a cada 10 minutos.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > MAX_PER_WINDOW
}

function str(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null
  const t = v.trim()
  if (!t) return null
  return t.slice(0, max)
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método não permitido' })
  }

  const body = typeof req.body === 'object' && req.body ? req.body : {}

  // Honeypot: campo escondido que gente de verdade não preenche.
  if (typeof body.site === 'string' && body.site.trim() !== '') {
    return res.status(201).json({ ok: true })
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'sem-ip'
  if (rateLimited(ip)) {
    return res.status(429).json({ error: 'Muitos envios. Tente de novo em alguns minutos.' })
  }

  const tipo = str(body.tipo, 20)
  const email = str(body.email, 254)?.toLowerCase() || null
  if (!tipo || !TIPOS.has(tipo)) return res.status(400).json({ error: 'Tipo inválido' })
  if (!email || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'Email inválido' })

  const nome = str(body.nome, 120)
  const mensagem = str(body.mensagem, 5000)
  if (tipo === 'contato' && (!nome || !mensagem)) {
    return res.status(400).json({ error: 'Nome e mensagem são obrigatórios' })
  }

  const consentimento = tipo === 'newsletter' && body.consentimento_newsletter === true

  if (!supabaseConfigured()) {
    return res.status(503).json({ error: 'Base indisponível' })
  }

  try {
    await supabaseInsert('leads', {
      tipo,
      email,
      nome,
      empresa: str(body.empresa, 160),
      mensagem,
      pagina: str(body.pagina, 300),
      utm_source: str(body.utm_source, 120),
      utm_medium: str(body.utm_medium, 120),
      utm_campaign: str(body.utm_campaign, 120),
      consentimento_newsletter: consentimento,
      consentimento_em: consentimento ? new Date().toISOString() : null,
    })
    return res.status(201).json({ ok: true })
  } catch {
    return res.status(502).json({ error: 'Não foi possível salvar agora' })
  }
}
