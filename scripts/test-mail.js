const nodemailer = require('nodemailer')
const user = process.env.SMTP_USER
const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '')
console.log('SMTP_USER =', user || '(vide)')
console.log('SMTP_PASS =', pass ? pass.length + ' caracteres' : '(vide)')
if (!user || !pass) { console.log('=> SMTP_USER / SMTP_PASS manquants dans .env'); process.exit(1) }
const port = Number(process.env.SMTP_PORT || 465)
const t = nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.gmail.com', port, secure: port === 465, auth: { user, pass } })
t.sendMail({ from: user, to: user, subject: 'Test SMTP', text: 'Test SMTP OK' })
  .then(() => console.log('OK : email envoye. Regarde la boite de reception (et Spam) de', user))
  .catch((e) => console.log('ERREUR :', e.code, '-', e.message))