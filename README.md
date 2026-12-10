# XO Royale
لعبة XO بسيطة للاعبين عبر رابط، بألوان سوداء وذهبية.

## تشغيل محلي
`npm install` ثم `npm start`

## النشر على Render
ارفع **الملفات داخل هذا المجلد** (وليس ملف ZIP نفسه) إلى مستودع GitHub، ثم أنشئ Web Service في Render واربط المستودع. Build command: `npm install`، Start command: `npm start`.

تنبيه: هذه نسخة أولية تحتاج اختباراً فعلياً على هاتفين. النتائج والغرف محفوظة في ذاكرة السيرفر فقط، وتضيع عند إعادة تشغيله؛ والاستضافة المجانية قد تتوقف عند الخمول. استعادة الغرفة تعتمد على رمز محفوظ في المتصفح نفسه. لا توجد ضمانات للاستمرارية دون استضافة وصيانة مناسبة.

## GitHub and Render (English)
1. Create a private repository at https://github.com/new named xo-royale.
2. Extract the ZIP and upload its contents, preserving public/index.html.
3. At https://dashboard.render.com/ create a Web Service, connect the repository, select Node and main, leave Root Directory empty, use npm install and npm start, and select Free if available.
4. Deploy and wait for Live. Open the generated URL on two different devices and test a match.
5. Render may require card verification even for a free service. Review its terms before adding payment details.
