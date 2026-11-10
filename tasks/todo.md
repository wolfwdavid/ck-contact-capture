# Contact Capture — tasks

## Built

- [x] Copy paper and citrus textures into `assets/images/`
- [x] `index.html` with name, email, phone, Instagram, met-at, note, consent, honeypot
- [x] `css/style.css` with CK design tokens, paper background, citrus header band
- [x] `js/config.js` with FormSubmit target, CC, fallback, owner links, vCard, event tags
- [x] `js/app.js`: `?at=` prefill, inline validation, Sending state, FormSubmit AJAX post
- [x] Success screen with first name, owner links, Save my contact (vCard 3.0 download)
- [x] Fallback block: details on screen, Copy details, prefilled mailto
- [x] Unconfigured notice when `FORMSUBMIT_TARGET` is still the placeholder
- [x] Show QR overlay with event-tag chips, URL text, Escape to close, graceful degrade without the QR library
- [x] `ck.json`, `.nojekyll`, `.gitignore`, `README.md`

## Owner follow-ups

- [ ] Set `FORMSUBMIT_TARGET` in `js/config.js`, submit once, click FormSubmit's activation email
- [ ] Flip `"configured": true` in `ck.json`
- [ ] Add the real Instagram URL to `OWNER_LINKS`
- [ ] Fill in `VCARD` (email, url, note) so Save my contact has real details
- [ ] Optionally set `CC_EMAIL` and `FALLBACK_EMAIL`
- [ ] Create the `ck-contact-capture` repo, push `master`, enable GitHub Pages (legacy branch build)
