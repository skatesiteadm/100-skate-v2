// Lê o parâmetro ?limit= das rotas públicas com segurança:
// aceita só inteiro entre 1 e o máximo, senão usa o padrão.
export function parseLimit(
  value: string | string[] | undefined,
  fallback: number,
  max = 50,
): number {
  const raw = Array.isArray(value) ? value[0] : value
  if (!raw || !/^\d{1,3}$/.test(raw)) return fallback
  const n = Number(raw)
  if (n < 1) return fallback
  return Math.min(n, max)
}
