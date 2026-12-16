# AthleitPRO Shared Firebase Backend Directory

This directory is reserved for the shared Firebase backend configuration used by both `apps/factory` and `apps/customer`:

- `firestore.rules` — Cloud Firestore security rules (to be authored during backend phase)
- `storage.rules` — Cloud Storage security rules (to be authored during backend phase)
- `functions/` — Firebase Cloud Functions (OTP, dispatch archival, audit triggers, etc.)
