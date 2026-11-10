# Contact Capture

A one-page site for keeping the contacts you make at live shows. Someone taps an NFC tag or scans a QR code, fills in a short form (name, email, phone, Instagram, where you met, a note), and their details land in your inbox. No backend, no account to run, nothing to pay for. Plain HTML, CSS and JavaScript on GitHub Pages.

Delivery runs through [FormSubmit](https://formsubmit.co), which forwards form posts to an email address.

## Setup (3 steps)

1. Open `js/config.js` and set `FORMSUBMIT_TARGET` to the email address you want contacts sent to. Until you do this the page still works, but it shows the person their own details to copy or email instead of sending them.
2. Open the page, fill in the form once and press Send. FormSubmit emails you a one-time activation link; click it. Every submission after that arrives in your inbox. FormSubmit's confirmation also gives you a random alias (looks like `a1b2c3d4e5f6...`) — you can put that alias in `FORMSUBMIT_TARGET` instead of your address so your email never appears in the page source.
3. Open `ck.json` and change `"configured": false` to `"configured": true` so the dashboard knows the page is live.

Optional, also in `js/config.js`:

- `CC_EMAIL` — a second address that gets a copy of every submission.
- `FALLBACK_EMAIL` — shown as an "Email them instead" button when sending fails (no signal, FormSubmit down). Leave empty to hide it.
- `OWNER_LINKS` — buttons shown after a successful send (Instagram, the book, anything). Links with an empty `url` are not shown.
- `VCARD` — what goes into the "Save my contact" card: your name, email, website, a short note.
- `EVENT_TAGS` — the quick-pick chips in Show QR mode.

## Use it at events

Open the page on your own phone and tap **Show QR**. Pick an event chip (show, sauna, market) and hold the phone out; the other person scans, fills in the form, and you move on. The QR encodes the page URL with the chosen tag, so every contact arrives labelled with where you met.

After they send, they see your links and a **Save my contact** button that adds you to their phone's contacts.

## Program an NFC tag

1. Install **NFC Tools** (free, iOS and Android).
2. Write → Add a record → URL.
3. Enter `https://wolfwdavid.github.io/ck-contact-capture/?at=show` (change `show` to whatever event the tag lives at).
4. Hold the tag to the back of the phone to write it.

For a printed QR, paste the same URL into any QR generator and print the result on a card or sticker.

### What `?at=` does

The value after `?at=` prefills the "Where did we meet?" field. `?at=sauna` prefills "sauna"; the person can still edit it. Use one tag or QR per venue and you get a free note of where each contact came from.

## Where contacts land

Each submission is an email in your inbox with the subject `New contact: <name> (<where>)` and the fields laid out as a table. Reply goes straight to the person. To keep a list, forward the emails to a Notion inbox or paste rows into a spreadsheet.

## Next phase (not built)

These need an account somewhere, so they are not part of this page:

- Auto-reply to the person when they sign up.
- Syncing contacts to a mailing list (Mailchimp, Buttondown, a Google Sheet via Apps Script).
- Sending an email blast about an upcoming show.

## Files

- `index.html`, `css/style.css`, `js/app.js` — the page.
- `js/config.js` — everything you edit.
- `ck.json` — metadata read by the dashboard.
- `assets/images/` — paper and citrus textures.
