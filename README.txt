MAKNAZUL 'IRFAN FOUNDATION CONSULT — Firebase-connected PWA

Included:
- Existing responsive branded consultation website and service directory
- Enquiry form writes to Cloud Firestore
- Firebase Email/Password admin sign-in restricted in the UI and Firestore rules to maknazulirfan@gmail.com
- Live admin enquiry dashboard, status updates and internal notes
- Cloud CSV export and JSON backup
- Password reset email flow
- Firestore security rules (firestore.rules)
- Installable PWA shell and foundation logo

IMPORTANT — REQUIRED FIREBASE CONSOLE SETUP BEFORE PUBLIC USE
1. Open Firebase Console and select project: maknazul-irfan-foundation.
2. In Authentication > Sign-in method, enable Email/Password.
3. In Authentication > Users, add the administrator account maknazulirfan@gmail.com. Set a strong password. Do not place the password in website files.
4. Verify the administrator email address using the Firebase verification email.
5. Open Firestore Database and create the database (production mode is recommended).
6. Open Firestore Database > Rules, replace the rules with the contents of firestore.rules, and Publish.
7. In Authentication > Settings > Authorized domains, ensure the exact GitHub Pages domain hosting this site is listed (for example, maknazulirfanacademy-coder.github.io if that is where you publish it).
8. Upload the updated website files to the same hosting location. Keep index.html, styles.css, app.js, sw.js, manifest.webmanifest and foundation-logo.png together.
9. Test a public enquiry from a separate/private browser, then sign in as the admin and confirm it appears. Confirm a visitor cannot read enquiries.

ADMIN ACCOUNT
Authorised administrator: maknazulirfan@gmail.com
Create this account manually in Firebase Authentication. The website cannot create an administrator account or set its password.

DATA AND SECURITY NOTES
- Firebase web config is public client configuration; security is enforced by Firebase Authentication and Firestore Rules, not by hiding this config.
- Public users can create validated enquiries only. Only the verified administrator email above can read, update or delete enquiry records.
- Do not collect passwords, bank details, identity documents or unnecessary sensitive information in enquiry descriptions.
- The app does not use Firebase Storage or Analytics. The measurement ID is retained in config but Analytics is not initialized.
- The service worker caches the app shell, not enquiry records. Enquiry submission requires an internet connection.


PHOTO UPDATE
- Service cards now display genuine Wikimedia Commons photographs.
- Each service is presented as one horizontal row, with the photograph on the left and service information on the right.
- Photographs are loaded from Wikimedia Commons over the internet; they are not bundled as local files in this ZIP.
- The service worker cache version was increased so browsers fetch the updated app files.
- See PHOTO_CREDITS.txt for authors, source pages and licence terms.
- The Janazah image previously supplied was not included in the uploaded ZIP; the current card uses a CC0 Commons Janazah photograph as a temporary replacement.
- Firebase project settings, administrator email restriction, Firestore data operations and rules were left unchanged by this photo/layout update.


LOGO UPDATE
The foundation-logo.png file has been replaced with the logo image supplied by the foundation. The service-worker cache version was updated to mif-consult-photo-v4 so browsers can load the new logo.

FINAL LOGO REPLACEMENT
foundation-logo.png has been replaced with the latest logo image supplied by the foundation. The service-worker cache version is now mif-consult-photo-v5.

SERVICE IMAGE EMPHASIS UPDATE
Service photographs are now larger and more prominent, with a gold border, rounded corners and stronger shadow. Each service remains in its own horizontal row, with the photograph on the left and service details on the right. Mobile image dimensions have also been increased. Cache version: mif-consult-photo-v6.
