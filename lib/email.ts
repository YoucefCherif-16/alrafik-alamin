import nodemailer from 'nodemailer'
import { Resend } from 'resend'
import { SITE, telAffiche } from './site'
import { fmtDate, fmtPrix } from './format'

type Resa = {
  reference: string
  token: string
  nom: string
  prenom: string
  email: string
  telephone: string
  offreTitre: string
  nombreVoyageurs: number
  total: number
  depart: { dateDepart: Date; dateRetour: Date }
}

export type SendResult = { ok: boolean; reason?: string }

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const wrap = (body: string) =>
  `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;text-align:right;line-height:1.9;color:#222;max-width:600px;margin:auto">
    <div style="text-align:center;margin-bottom:16px"><img src="${SITE.url}/logo.jpg" alt="${esc(SITE.nomLatin)}" height="70" style="height:70px;width:auto" /></div>
    ${body}
  </div>`

const smtpOk = () => !!process.env.SMTP_USER && !!process.env.SMTP_PASS
const resendOk = () => {
  const k = process.env.RESEND_API_KEY
  return !!k && !k.includes('VOTRE')
}
export const emailConfigured = () => smtpOk() || resendOk()

// بريد الوكالة: يستقبل الإشعارات وتُوجَّه إليه ردود الزبائن
const adminTo = () => process.env.ADMIN_NOTIFY_EMAIL || process.env.SMTP_USER || ''
const replyAddr = () => process.env.SMTP_USER || SITE.email || process.env.ADMIN_NOTIFY_EMAIL || undefined

async function send(to: string, subject: string, html: string, replyTo?: string): Promise<SendResult> {
  if (!to) return { ok: false, reason: 'no-recipient' }
  const body = wrap(html)
  const rt = replyTo || replyAddr()
  try {
    if (smtpOk()) {
      const port = Number(process.env.SMTP_PORT || 465)
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: (process.env.SMTP_PASS || '').replace(/\s+/g, '') },
      })
      await transporter.sendMail({ from: `"${SITE.nom}" <${process.env.SMTP_USER}>`, to, subject, html: body, replyTo: rt })
      return { ok: true }
    }
    if (resendOk()) {
      const resend = new Resend(process.env.RESEND_API_KEY)
      const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        to,
        subject,
        html: body,
        ...(rt ? { replyTo: rt } : {}),
      })
      if (error) {
        console.error('Resend error:', error)
        return { ok: false, reason: 'send-failed' }
      }
      return { ok: true }
    }
    console.warn('Email non envoyé : SMTP_USER/SMTP_PASS (ou RESEND_API_KEY) manquants')
    return { ok: false, reason: 'not-configured' }
  } catch (e) {
    console.error('email error:', e)
    return { ok: false, reason: 'send-failed' }
  }
}

const lien = (r: Resa) => `${SITE.url}/reservation/${r.token}`
const contact = () =>
  `<p>للتواصل: هاتف / واتساب <strong dir="ltr">${telAffiche()}</strong>${SITE.email ? ` - ${esc(SITE.email)}` : ''}</p>`

const resume = (r: Resa) =>
  `<ul>
    <li>رقم الحجز: <strong>${esc(r.reference)}</strong></li>
    <li>العرض: ${esc(r.offreTitre)}</li>
    <li>الانطلاق: ${fmtDate(r.depart.dateDepart)} - العودة: ${fmtDate(r.depart.dateRetour)}</li>
    <li>عدد المسافرين: ${r.nombreVoyageurs}</li>
    <li>المبلغ الإجمالي: ${fmtPrix(r.total)}</li>
  </ul>`

// ---------- رسائل للزبون ----------
export async function sendReservationEmail(r: Resa) {
  return send(
    r.email,
    `تم تسجيل حجزك ${r.reference} - ${SITE.nom}`,
    `<p>السلام عليكم ${esc(r.prenom)} ${esc(r.nom)}،</p>
     <p>✅ <strong>تم الحجز بنجاح.</strong> يمكنك الآن التوجه إلى الوكالة من أجل الدفع وتقديم الوثائق المطلوبة.</p>
     ${resume(r)}
     <p>الوثائق المطلوبة: ${esc(SITE.documents)}</p>
     ${contact()}
     <p>لمتابعة حجزك أو إلغائه: <a href="${lien(r)}">${lien(r)}</a></p>
     <p>بارك الله فيك،<br/>${SITE.nom}</p>`
  )
}

export async function sendConfirmeeEmail(r: Resa) {
  return send(
    r.email,
    `تم تأكيد حجزك ${r.reference} - ${SITE.nom}`,
    `<p>السلام عليكم ${esc(r.prenom)} ${esc(r.nom)}،</p>
     <p>الحمد لله، تم <strong>تأكيد</strong> حجزك.</p>
     ${resume(r)}
     ${contact()}
     <p>${SITE.nom}</p>`
  )
}

export async function sendAnnuleeEmail(r: Resa, par: 'admin' | 'client') {
  return send(
    r.email,
    `تم إلغاء الحجز ${r.reference} - ${SITE.nom}`,
    `<p>السلام عليكم ${esc(r.prenom)} ${esc(r.nom)}،</p>
     <p>${par === 'client' ? 'تم إلغاء حجزك بناءً على طلبك.' : 'تم إلغاء حجزك من طرف الوكالة.'}</p>
     ${resume(r)}
     ${contact()}
     <p>${SITE.nom}</p>`
  )
}

export async function sendSupprimeeEmail(r: Resa) {
  return send(
    r.email,
    `تم حذف الحجز ${r.reference} - ${SITE.nom}`,
    `<p>السلام عليكم ${esc(r.prenom)} ${esc(r.nom)}،</p>
     <p>نُعلمك أنه تم <strong>حذف حجزك</strong> من نظام الوكالة. للاستفسار تواصل معنا.</p>
     ${resume(r)}
     ${contact()}
     <p>${SITE.nom}</p>`
  )
}

export async function sendReplyEmail(to: string, nom: string, original: string, reply: string) {
  return send(
    to,
    `رد على رسالتك - ${SITE.nom}`,
    `<p>السلام عليكم ${esc(nom)}،</p>
     <p>${esc(reply).replace(/\n/g, '<br/>')}</p>
     <hr/>
     <p style="color:#666;font-size:13px">رسالتك الأصلية:<br/>${esc(original).replace(/\n/g, '<br/>')}</p>
     ${contact()}
     <p>${SITE.nom}</p>`
  )
}

// ---------- إشعارات للوكالة ----------
export async function sendAdminNewReservation(r: Resa) {
  return send(
    adminTo(),
    `حجز جديد ${r.reference}`,
    `<p>حجز جديد من ${esc(r.prenom)} ${esc(r.nom)} - الهاتف ${esc(r.telephone)} - ${esc(r.email)}</p>
     ${resume(r)}
     <p><a href="${SITE.url}/admin/dashboard">فتح لوحة الحجوزات</a></p>`,
    r.email
  )
}

export async function sendAdminAnnulation(r: Resa) {
  return send(
    adminTo(),
    `إلغاء حجز ${r.reference}`,
    `<p>قام ${esc(r.prenom)} ${esc(r.nom)} (${esc(r.telephone)}) بإلغاء حجزه.</p>${resume(r)}`,
    r.email
  )
}

export async function sendContactNotification(m: { nom: string; telephone: string; email: string; contenu: string }) {
  return send(
    adminTo(),
    `رسالة جديدة من ${m.nom}`,
    `<p>الاسم: ${esc(m.nom)}<br/>الهاتف: ${esc(m.telephone)}<br/>البريد: ${esc(m.email) || '-'}</p>
     <p>${esc(m.contenu).replace(/\n/g, '<br/>')}</p>
     <p><a href="${SITE.url}/admin/messages">الرد من لوحة التحكم</a></p>`,
    m.email || undefined
  )
}