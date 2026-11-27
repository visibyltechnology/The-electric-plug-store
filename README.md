# The Electric Plug — recovery build

This repository contains a production-bundle recovery from the last successful Vercel deployment.

## Recovery status
- Restored the deployed React application bundle and stylesheet.
- Preserved the Firebase client configuration and existing Firestore/Auth integration embedded in the deployed bundle.
- Preserved the Cloudinary upload integration embedded in the deployed bundle.
- Restored the client-side routes through the Vercel SPA rewrite.
- Replaced missing logo/placeholder asset references with local SVG recovery assets.

## Important limitation
The original editable React source files could not be retrieved reliably from the Vercel source archive. This recovery therefore preserves the compiled application, not the original source tree. Before making feature changes, the original source should be reconstructed from the bundle or recovered from another source. Runtime integrations still require live verification against Firebase, Cloudinary, email and payment providers.

## Deploy
The static production bundle is in `public/`. Vercel is configured to serve it directly without a rebuild step.
