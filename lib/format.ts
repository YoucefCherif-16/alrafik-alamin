import { SITE } from './site'

export function fmtDate(d: Date | string) {
  return new Date(d).toLocaleDateString('ar-u-ca-gregory-nu-latn', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// 390000 -> "390 000 دج"
export function fmtPrix(n: number) {
  return `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')} ${SITE.devise}`
}

export const STATUTS: Record<string, { text: string; cls: string }> = {
  en_attente: { text: 'قيد الانتظار', cls: 'bg-yellow-100 text-yellow-800' },
  confirmee: { text: 'مؤكد', cls: 'bg-green-100 text-green-800' },
  annulee: { text: 'ملغى', cls: 'bg-red-100 text-red-700' },
}

export const CHAMBRES: Record<string, string> = {
  double: 'ثنائية',
  triple: 'ثلاثية',
  quadruple: 'رباعية',
}