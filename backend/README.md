# Backend access update

Replace `ScamChecker.java` in your existing Java backend project with this version, then compile and restart that project using its normal command. Keep all its other Java classes, rules, and history files. This file is not a standalone application without those classes.

The `/check` endpoint now permits the current Lovable preview and local preview origins, handles OPTIONS requests, and includes cross-origin headers on scan results and validation errors. Other browser origins are rejected. CORS is not authentication; the existing public API remains public to non-browser clients.

After publishing or adding a custom domain, set `SCAM_CHECKER_ALLOWED_ORIGINS` on your Java backend to the exact app origin (for example `https://your-app-domain.com`, without a trailing slash). Multiple origins can be comma-separated. This is a public setting, not a secret.

The frontend posts form-encoded `message` to `${VITE_API_BASE_URL}/check`. Results use the backend score, verdict, and reasons. The Java backend stores scan text in `history.txt`; do not paste personal or sensitive details.

Test the Java origin policy with JDK 17+ using `python3 backend/test-cors.py`. This tests the actual permission method in isolation; compiling the whole application also needs your other Java source files.