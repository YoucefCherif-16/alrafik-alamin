import { MessageCircle } from 'lucide-react'
import { waLink } from '@/lib/site'

export function WhatsAppButton() {
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      className="wa-pulse fixed bottom-8 left-8 bg-green-500 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-transform z-50"
    >
      <MessageCircle size={32} />
    </a>
  )
}