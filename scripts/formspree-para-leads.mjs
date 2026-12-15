#!/usr/bin/env node
// Converte exportações CSV do Formspree num CSV com as colunas da tabela public.leads,
// pronto pra importar no Supabase (Table Editor > leads > Insert > Import data from CSV).
//
// Uso:
//   node scripts/formspree-para-leads.mjs contato=contato.csv acesso_antecipado=acesso.csv popup=popup.csv > leads.csv
//
// Cada argumento é tipo=arquivo. Tipos aceitos: contato, acesso_antecipado, popup, newsletter.
// Ninguém entra com consentimento de newsletter: isso só vem de opt-in novo.

import { readFileSync } from 'node:fs'

const TIPOS = new Set(['contato', 'acesso_antecipado', 'popup', 'newsletter'])

function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') q = false
      else field += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += c
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row) }
  return rows.filter((r) => r.some((v) => v.trim() !== ''))
}

function esc(v) {
  if (v == null) return ''
  const s = String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function pick(obj, names) {
  for (const n of names) {
    const k = Object.keys(obj).find((key) => key.trim().toLowerCase() === n)
    if (k && obj[k] && obj[k].trim()) return obj[k].trim()
  }
  return null
}

function toIso(v) {
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

const cols = ['created_at', 'tipo', 'email', 'nome', 'empresa', 'mensagem', 'consentimento_newsletter', 'origem_importacao']
const out = [cols.join(',')]
const seen = new Set()
let total = 0
let skipped = 0

for (const arg of process.argv.slice(2)) {
  const [tipo, file] = arg.split('=')
  if (!TIPOS.has(tipo) || !file) {
    console.error(`Argumento inválido: ${arg}`)
    process.exit(1)
  }
  const [header, ...rows] = parseCsv(readFileSync(file, 'utf8'))
  for (const r of rows) {
    const obj = Object.fromEntries(header.map((h, i) => [h, r[i] ?? '']))
    const email = pick(obj, ['email', '_replyto', 'e-mail'])?.toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { skipped++; continue }
    const created = toIso(pick(obj, ['_date', 'date', 'submitted at', 'created_at', 'data'])) || new Date().toISOString()
    const mensagem = pick(obj, ['mensagem', 'message'])
    const key = `${tipo}|${email}|${created}|${mensagem || ''}`
    if (seen.has(key)) { skipped++; continue }
    seen.add(key)
    out.push([
      created, tipo, email,
      pick(obj, ['nome', 'name']),
      pick(obj, ['empresa', 'company']),
      mensagem,
      'false',
      'formspree',
    ].map(esc).join(','))
    total++
  }
}

process.stdout.write(out.join('\n') + '\n')
console.error(`${total} linhas prontas, ${skipped} puladas (sem e-mail válido ou repetidas).`)
