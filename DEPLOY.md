# النشر على Vercel (خطوة بخطوة)

## قبل النشر
1. أوقف الموقع المحلي، ثم نظّف بيانات التجربة (حجوزات ورسائل فقط):
   `npm run clean:test` ثم `npm run clean:test -- --yes`
2. خذ نسخة احتياطية: `npm run backup` (تُحفظ في مجلد backups، ولا تُرفع إلى Git)
3. تأكد أن البناء ينجح: `npm run build`

## رفع الكود
1. `git init` (إن لم يكن موجوداً) ثم `git add .` ثم `git commit -m "site"`
2. أنشئ مستودعاً **خاصاً (Private)** على GitHub أو GitLab، وادفع الكود إليه.
   (ملف `.env` لا يُرفع، فهو مستثنى في `.gitignore`.)

## على Vercel
1. vercel.com ← Add New ← Project ← اختر المستودع.
2. أضف المتغيرات في Environment Variables (قبل أول Deploy):
   - `DATABASE_URL` : رابط Neon (للنشر يُفضّل رابط الـ **Pooled connection**)
   - `JWT_SECRET` : نفس القيمة الموجودة في `.env` المحلي
   - `ENCRYPTION_KEY` : **نفس القيمة بالضبط** (إن ضاعت لا تُفكّ تشفير الجوازات)
   - `NEXT_PUBLIC_SITE_URL` : رابط الموقع (مثال https://votre-domaine.com)
   - `SMTP_USER` و `SMTP_PASS` و `SMTP_HOST` و `SMTP_PORT` و `ADMIN_NOTIFY_EMAIL`
3. اضغط Deploy.

## الدومين
1. اشترِ دومين (يمكن شراؤه من Vercel مباشرة أو من أي مسجّل).
2. Vercel ← Settings ← Domains ← أضف الدومين واتبع تعليمات DNS.
3. حدّث `NEXT_PUBLIC_SITE_URL` بالرابط النهائي ثم أعد النشر (Redeploy).

## بعد النشر
- جرّب: حجز كامل، إلغاؤه، رسالة من «اتصل بنا»، رد الأدمن، وصول البريد.
- شارك رابط الموقع على فيسبوك للتأكد من ظهور الشعار في المعاينة.
- شغّل `npm run backup` بانتظام.