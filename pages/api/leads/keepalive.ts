import type { NextApiRequest, NextApiResponse } from 'next'
import { supabasePing } from 'lib/supabaseRest'

// Chamado uma vez por dia pelo Cron da Vercel (vercel.json) para o projeto
// grátis do Supabase não pausar por falta de uso.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Não autorizado' })
  }
  try {
    const status = await supabasePing('leads')
    return res.status(status === 200 ? 200 : 502).json({ supabase: status })
  } catch {
    return res.status(502).json({ supabase: 'erro' })
  }
}
