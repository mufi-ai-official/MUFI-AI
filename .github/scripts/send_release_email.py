#!/usr/bin/env python3
"""Email opted-in Mufi users about a new release. Run only from GitHub Actions.
Secrets come from environment variables (GitHub Actions secrets) - never commit them.
See RELEASE_EMAIL.md. Recipients: Firestore users where releaseEmails == true.
Each user gets an individual email (addresses are never exposed to each other)."""
import json, os, smtplib, ssl, sys, time
from email.message import EmailMessage
DRY = os.environ.get('DRY_RUN', 'true').lower() != 'false'
TAG = os.environ.get('RELEASE_TAG') or 'new version'
NAME = os.environ.get('RELEASE_NAME') or ('Mufi AI ' + TAG)
URL = os.environ.get('RELEASE_URL') or 'https://mufi.fs.kg/download.html'
NOTES = (os.environ.get('RELEASE_NOTES') or '').strip()[:2000]
REQUIRED = ['FIREBASE_SERVICE_ACCOUNT', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM']
missing = [k for k in REQUIRED if not os.environ.get(k)]
if missing:
    print('::warning::Release email not configured. Missing GitHub Actions secrets: ' + ', '.join(missing))
    print('Add them under Settings > Secrets and variables > Actions. See RELEASE_EMAIL.md.')
    sys.exit(0 if DRY else 1)
from google.cloud import firestore
from google.oauth2 import service_account
creds = service_account.Credentials.from_service_account_info(json.loads(os.environ['FIREBASE_SERVICE_ACCOUNT']))
db = firestore.Client(project=creds.project_id, credentials=creds)
users = []
for doc in db.collection('users').where('releaseEmails', '==', True).stream():
    data = doc.to_dict() or {}
    email = (data.get('email') or '').strip()
    if '@' in email:
        users.append((data.get('name') or 'Mufi user', email))
print('Opted-in recipients:', len(users), '| release:', NAME, '| dry_run:', DRY)
if DRY or not users:
    print('Dry run or no recipients - no email sent.')
    sys.exit(0)
ctx = ssl.create_default_context()
port = int(os.environ['SMTP_PORT'])
sent = failed = 0
with smtplib.SMTP(os.environ['SMTP_HOST'], port, timeout=30) as server:
    server.starttls(context=ctx)
    server.login(os.environ['SMTP_USER'], os.environ['SMTP_PASS'])
    for name, email in users:
        msg = EmailMessage()
        msg['From'] = os.environ['MAIL_FROM']
        msg['To'] = email
        msg['Subject'] = NAME + ' is here - update Mufi AI'
        body = 'Assalam-o-Alaikum ' + name + ',\n\nA new Mufi AI release (' + TAG + ') is available.\n\n' + (NOTES + '\n\n' if NOTES else '') + 'Download: ' + URL + '\nWebsite: https://mufi.fs.kg\n\nYou are receiving this because you turned on release emails in your Mufi profile. Turn it off any time at https://mufi.fs.kg/profile.html\n\n- Mufi AI by Muzammil'
        msg.set_content(body)
        try:
            server.send_message(msg)
            sent += 1
        except Exception as exc:
            failed += 1
            print('Failed for one recipient:', type(exc).__name__)
        time.sleep(1)
print('Sent:', sent, 'Failed:', failed)
sys.exit(1 if failed and not sent else 0)
