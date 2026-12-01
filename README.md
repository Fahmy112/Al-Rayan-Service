<!-- @format -->

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## تسجيل الدخول وإدارة الحسابات

لوحة التحكم وواجهات `/api/*` محمية بتسجيل الدخول. يظل حساب المدير الأساسي معرّفًا بمتغيرات البيئة، بينما تُخزّن الحسابات الإضافية في مجموعة `users` داخل MongoDB. اضبط المتغيرات التالية في `.env.local` محليًا، وفي إعدادات البيئة الخاصة بالنشر:

- `MONGODB_URI`: اتصال MongoDB، ويُستخدم أيضًا لحفظ الحسابات الإضافية.
- `ADMIN_USERNAME`: اسم مستخدم المدير الأساسي.
- `ADMIN_PASSWORD_HASH`: بصمة كلمة مرور المدير بصيغة bcrypt؛ لا تضع كلمة المرور نفسها هنا.
- `AUTH_SECRET`: سر عشوائي لا يقل عن 32 بايتًا لتوقيع جلسات الدخول.

أنشئ بصمة كلمة المرور باستخدام bcryptjs المثبّت بالمشروع:

```bash
node -e "require('bcryptjs').hash('YourPassword', 12).then(console.log)"
```

وأنشئ سر الجلسات باستخدام Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

انسخ القيم الناتجة إلى متغيرات البيئة، ولا تحفظ الأسرار في Git. صلاحية جلسة الدخول 8 ساعات، وتُخزّن في cookie من نوع `HttpOnly` و`SameSite=Strict`.

بعد تسجيل الدخول بحساب المدير، استخدم صفحة `/users` لإنشاء الحسابات الإضافية. اسم المستخدم من 3 إلى 32 حرفًا إنجليزيًا أو رقمًا أو نقطة أو شرطة، وكلمة المرور 12 حرفًا على الأقل. الحسابات الإضافية لا يمكنها فتح صفحة `/accounts` المالية أو إنشاء حسابات أخرى.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
