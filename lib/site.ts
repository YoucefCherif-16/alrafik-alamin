// ====== معلومات الوكالة (عدّلها هنا) ======
export const SITE = {
  nom: 'الرفيق الأمين',
  nomLatin: 'Al-Rafiq Al-Amin',
  telephone: '0793397546',
  whatsapp: '213793397546', // الرقم بالصيغة الدولية للجزائر (+213) بدون + وبدون 0
  tiktok: 'https://www.tiktok.com/@elrafikelamine',
  facebook: 'https://www.facebook.com/share/1NDnsngLJr/',
  email: 'elrafikelamine897@gmail.com', // أضف البريد هنا عند فتح الحساب (مثال: contact@domaine.com)
  adresse: '', // أضف العنوان هنا إن أردت
  licence: '', // رقم السجل التجاري / رخصة الوكالة إن أردت إظهاره في الموقع
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  devise: 'دج',
  documents: 'جواز السفر ساري المفعول وباقي الوثائق المطلوبة، وسنوافيك بالتفاصيل في الوكالة.',
}

export function telAffiche() {
  return SITE.telephone.replace(/(\d{2})(?=\d)/g, '$1 ')
}

export function waLink(text?: string) {
  return `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}