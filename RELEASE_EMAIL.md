# Mufi release emails (free) and welcome/verification email

## What is implemented

- Users opt in on https://mufi.fs.kg/profile.html ("Email me when a new Mufi version is released"). This saves `releaseEmails: true` on their Firestore `users/{uid}` document. Nobody is emailed without opting in.
- `.github/workflows/release-email.yml` runs automatically when a GitHub Release is **published**, and can be run manually (Actions tab) with a dry-run option.
- `.github/scripts/send_release_email.py` reads opted-in users from Firestore and sends each person an individual email (addresses are never exposed to each other) with an opt-out link to the profile page.
- GitHub Actions minutes are free for this public repository, so this route costs nothing.

## One-time setup (owner only - secrets are never committed)

Add these under **GitHub repo > Settings > Secrets and variables > Actions > New repository secret**:

| Secret | Value |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT` | Whole JSON key: Firebase Console > Project settings > Service accounts > Generate new private key. Treat it like a password; never paste it into code, issues or chat. |
| `SMTP_HOST` | e.g. `smtp.gmail.com` or Brevo `smtp-relay.brevo.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | SMTP username (for Gmail: your Gmail address) |
| `SMTP_PASS` | Gmail **App Password** (needs 2-Step Verification) or Brevo SMTP key - not your normal password |
| `MAIL_FROM` | e.g. `Mufi AI <you@example.com>` |

Then test: **Actions > Release email to opted-in users > Run workflow**, keep **Dry run = true**. It reports how many opted-in recipients exist and sends nothing. Run again with dry run off to send a real test announcement.

Until the secrets are added, a manual dry run succeeds with a warning naming the missing secrets, and a real release run fails visibly instead of silently pretending to send.

## Free limits to know

- Gmail SMTP: roughly 500 recipients/day on a normal account; sending bulk mail from Gmail can trigger spam filtering. Brevo's free plan allows about 300 emails/day. Either is fine while the opted-in list is small; move to a proper provider (Brevo/Resend/Mailgun) as it grows.
- The script sends one email per second to stay polite with SMTP providers.

## Why not the Firebase "Trigger Email" extension?

That extension (and Cloud Functions generally) requires the Firebase **Blaze (pay-as-you-go) billing plan** - it cannot be installed on the free Spark plan, even if usage would be near zero. That is the billing limit. The GitHub Actions route above avoids it entirely.

The sign-up code already queues a welcome message into a Firestore `mail` collection in the format that extension expects, so if the project ever moves to Blaze, installing Trigger Email with collection `mail` would start sending those welcome emails with no code change. Until then those documents simply sit in Firestore and the Firebase verification email (below) is the welcome email users receive.

## Welcome + verification email (already live, free)

- On sign-up the site calls Firebase `sendEmailVerification()`, tells the user a welcome verification email was sent, and the login/profile pages show verification status with a **Resend verification email** button.
- Customise the wording/branding free in **Firebase Console > Authentication > Templates** (email verification, password reset). Custom sender domain there needs DNS records for the domain.
- Forgot password works with username or email on the login page, and from the profile page.
