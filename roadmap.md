# Local scam checking
- [x] Remove external API calls and use the uploaded rules directly in the app.
- [x] Keep the last 10 scans locally, including existing valid history.
- [x] Test rule scoring and verify scans, history, and no external requests in the browser.
- [x] Read uploaded LengthRule.java and match its exact bonus eligibility: under 60 characters and already suspicious.

# Java backend connection
- [x] Replace local checks with form-encoded POST requests and display the backend score, verdict, and reasons.
- [x] Preserve local scan history and update the message privacy notice.
- [x] Test requests and verify the browser flow against the Java endpoint.
- [ ] Redeploy `backend/ScamChecker.java` to Onrender so the current Lovable preview origin is allowed; the published app and local preview already work.