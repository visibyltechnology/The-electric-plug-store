# The Electric Plug — recovery build

This repository restores the last accessible production storefront deployment.

## What is restored
- Production React application bundle and stylesheet in `public/assets/`.
- HTML entry point and SPA route fallback for storefront, checkout, and admin routes.
- Firebase client integration and the existing Cloudinary image integration.
- Local Vite development/build configuration.

## Verification performed
- Vercel preview build completed successfully from GitHub commit `845dc049164e29defc33d195aaba4c3a81e177f8`.
- `npm run build` and JavaScript syntax validation passed.
- Preview root, JavaScript, CSS, logo, `/admin`, and `/checkout` returned HTTP 200.
- Firebase product catalogue returned 164 product documents; all 164 were visible and had an image reference.
- Categories and brands collections were readable.
- Unauthenticated requests to orders, users, customers, settings, and admins returned HTTP 403.
- A sampled Cloudinary product image returned HTTP 200.

## Important recovery limitations and follow-up
- The original editable React source files were not recoverable from the deployment archive. The application is preserved as a compiled production bundle, not the original source tree. Feature development should wait until source is reconstructed or recovered.
- The compiled bundle contains a broad admin fallback: it treats `hassan@email.com` **or any signed-in email containing the word `admin`** as an administrator. Replace this with the client's exact approved admin identity and review the live Firestore security rules before production use.
- Checkout contains a Klump BNPL integration. Its script URL responds, but no live payment was attempted. The word “Paystack” appears as a storefront label; a working Paystack transaction flow was not found in the recovered bundle.
- EmailJS configuration is present, but a real email delivery test has not been performed.
- Cloudinary uses the `electricplug` upload preset. Review preset restrictions (file types, size, folder and rate limits) before allowing public uploads.
- Firebase web configuration is embedded in the frontend, as is normal for Firebase client apps. Privileged access must be enforced by Firestore Security Rules, not by frontend checks alone.

## Local development
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```
Vite outputs the deployable static site to `dist/`; Vercel is configured to build and serve that directory.
