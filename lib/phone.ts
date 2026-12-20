// يحوّل رقماً جزائرياً (0793397546) إلى صيغة واتساب الدولية (213793397546)
export function waPhone(p: string) {
  const d = p.replace(/\D/g, '')
  if (d.startsWith('00')) return d.slice(2)
  if (d.startsWith('213')) return d
  if (d.startsWith('0')) return '213' + d.slice(1)
  return d
}