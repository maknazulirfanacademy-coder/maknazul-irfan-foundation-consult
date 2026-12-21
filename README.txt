JANAZAH IMAGE CACHE FIX — V15

The current service worker uses cache v14 and can keep serving the previous image.

1. Replace the repository root sw.js with this sw.js.
2. Commit the change to main.
3. Wait for GitHub Pages to deploy, close all website tabs, and reopen the site.

This version uses cache v15, deletes older mif-consult caches on activation, and checks
the network first for images/03-janazah.jpg. No app.js or Firebase changes are needed.
