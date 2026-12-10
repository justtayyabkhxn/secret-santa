# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Friends groups and office teams in India, mostly young adults, coordinating over WhatsApp. They open the app on a phone from a shared link. One person organizes; everyone else joins in under a minute.

## Product Purpose
Run a Secret Santa without a spreadsheet or a bowl of paper slips. The organizer creates a party and shares one join link. Each person adds their name and one thing they like or want. The admin starts the draw when everyone is in, and each person privately sees who they are gifting. Success: everyone joins from WhatsApp without help, nobody learns a secret they shouldn't, and the reveal feels like a moment.

## Positioning
Secrets are enforced on the server, not by promise. Players see only who's playing, never anyone's wish. The organizer sees wishes only after a reveal time they set (default 11:30 PM IST, 1 Jan 2027). Nobody, the organizer included, can see the pairings.

## Operating Context
- Links travel through WhatsApp and office chat. The phone share sheet is the main distribution channel.
- No accounts. Each person's bookmarked personal link is their identity; the organizer's link is their admin key.
- Routes: `/` create party · `/j/<code>` join · `/p/<token>` personal page and reveal · `/admin/<key>` organizer (share link, remove players, start the draw, see wishes after the reveal time).

## Capabilities and Constraints
- Next.js 16 (App Router, server actions, cache components), MongoDB, Tailwind v4. Mobile-first.
- The draw needs at least 3 players and closes joining. Max 100 players per party.
- Reveal time is entered and shown in IST.
- Not built: email, login, exclusions (e.g. couples), re-draw.

## Brand Commitments
- The name is "Aliya ki Party" (renamed from "Secret Santa"). The user rejected an alternative name ("Parchi").
- The user rejected two looks: a plain white form ("very generic") and an emoji-heavy kiddy festive look.

## Evidence on Hand
No testimonials, user counts, or press. Don't invent any.

## Product Principles
1. One link in, one tap to reveal. Every step should be finishable from a WhatsApp tap.
2. The secret is the product. Each screen shows only what that person is allowed to know.
3. The reveal is a moment, not a table row.
4. Grown-up fun: playful enough for an office party, not childish.
