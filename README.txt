MAKNAZUL 'IRFAN FOUNDATION CONSULT — SERVICE IMAGE REPLACEMENT

WHY THE OLD PICTURES REMAINED
The live repository's app.js still pointed to Wikimedia Special:FilePath URLs. It was not yet using the new local AI images. This package contains nine local image files and the exact code/cache changes needed.

UPLOAD STEPS (GitHub mobile app or website)
1. Open your repository: maknazulirfanacademy-coder/maknazul-irfan-foundation-consult
2. Upload the entire images folder to the repository root (so the paths are /images/01-aqiqah.jpg etc.).
3. Open app.js. Replace ONLY the existing declarations from the first line (const PHOTO_FILES or const PHOTO_URLS) through the end of the const SERVICES array with the contents of APP_JS_TOP_REPLACEMENT.txt. Do not replace or delete anything beginning with const ADMIN_EMAIL.
4. Replace the repository's sw.js with this package's sw.js.
5. Commit the changes to the default branch and wait for GitHub Pages to deploy.
6. On your phone, open the site in Chrome, tap the address-bar lock/site settings if needed, clear site data for this site, then reopen the site. Alternatively open the site in an Incognito tab for a clean test.

IMPORTANT
- The images are AI-generated illustrative images, not documentary photographs of actual foundation events.
- Keep index.html, styles.css, Firebase configuration, admin code, and enquiry code unchanged.
- The service worker cache is incremented to v13 and removes previous mif-consult caches on activation.
