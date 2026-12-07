# Durga Furniture website: handover notes

## How to open it

Double-click `index.html`. There is no build step and nothing to install. Everything,
including fonts and animation libraries, is in this folder, so it works offline.

To show it on a phone, copy the whole folder (not just `index.html`) to the phone and
open `index.html` in Chrome, or host the folder anywhere (see "Before it goes live").

## Confirm with the owner

Nothing below was invented, but each item needs the owner's OK.

**Contact and listing**
1. Is **+91 94666 44494** on WhatsApp? Every WhatsApp button uses it. If WhatsApp is on
   a different number, change `whatsapp` in `js/data.js` and the `wa.me/919466644494`
   links in `index.html`.
2. The address, written as: *Nirankari Bhawan Rd, near Oil Depot Phatak, Subhash Nagar,
   Jai Dev Nagar, Urban Estate II, Hisar, Haryana 125001*.
3. Hours: **8 AM to 8 PM, every day**, including holidays and festivals. The "Open now /
   Closed now" badge uses these hours in India time.
4. Google rating: **4.9 from 577 reviews**, as of December 2026. Update the number when
   it changes (`index.html`, the hero and the rating section).
5. Do "Read the reviews on Google" and "Get directions" open **their** Google listing?
   They currently search for "Durga Furniture, Subhash Nagar, Hisar". If the owner sends
   their exact Google Maps share link, use that instead.

**What they sell**
6. **Beds, Dining and Wardrobes** are now shown without any "to be confirmed" note. Check
   that they make or sell these. If not, remove them from `index.html` (categories and
   enquiry chips) and from `js/data.js`. They are still marked `status: "tbc"` in
   `js/data.js` as a reminder.
7. Is "Furniture maker & store" the right description? Do they make sofas themselves?
8. Custom process wording (sketch, wood frame, cushioning, finished and installed): is
   this how their custom work actually goes?
9. Is installation always included, or only on request?
10. Curtains: do they stitch them, supply them, or both?

**Photos and brand**
11. All photos are free stock photos, and the page no longer labels them. Ask for
    **their own photos** of real pieces and the store front, and swap them in before the
    site goes public (`js/data.js` for the gallery, `assets/img/hero-*` for the hero).
12. The logo is a placeholder (a drawn sofa plus "Durga Furniture"). Ask for their logo,
    if they have one.
13. The map is a drawn illustration, not to scale. Check that the landmarks (Oil Depot
    Phatak, Nirankari Bhawan Rd, Subhash Nagar) sit where the owner expects, relative
    to each other.

## Adding Google reviews

The rating section has a "What customers say on Google" row. It stays hidden until
reviews are added.

1. Open the store's Google listing and pick 3 to 6 short, real reviews (1 to 4 sentences).
2. In `js/data.js`, add each one to `reviews`, copied word for word:
   `{ name: "Name S.", rating: 5, when: "2 months ago", text: "Exact review text." }`
3. Use the name as Google shows it (first name and last initial is fine). Don't edit or
   shorten a review's meaning. Long reviews get a "Read more" link automatically.

## Editing content

- **Products and gallery:** `js/data.js`. Each product has a category, title, image
  path, alt text and photo credit. Images need two sizes: `name-480.webp` and
  `name-900.webp`.
- **Text, phone links, sections:** `index.html`.
- **Colours and fonts:** the variables at the top of `css/styles.css` (`--maroon`,
  `--marigold` and so on).
- **Animations:** `js/main.js`, one function per section.

Rules to keep: no prices, testimonials, years in business or awards unless the owner
provides them in writing.

## Before it goes live online

- Remove `<meta name="robots" content="noindex, nofollow">` in `index.html` so Google can
  list the site. Leave it in until the owner has approved everything above.
- Replace the stock photos with the store's own photos. Customers would otherwise take
  the stock photos for the store's own work.
- Update `CREDITS.md` if any photos change.
- Any static host works (Netlify, GitHub Pages, Cloudflare Pages, or plain web hosting).
  Upload the whole folder.

## What was tested

- Chrome at 360 × 740 (mobile, touch) and 1440 × 900 (desktop): no console errors and no
  sideways scrolling.
- With "reduce motion" turned on: no loader and no movement, everything static.
- With JavaScript turned off: all text, contact buttons, categories and process steps
  are visible. The gallery shows a "message us on WhatsApp" note instead.
- With the CPU slowed 4×, roughly a mid-range Android: both pinned scroll sections run at
  about 57 to 60 fps.
- Not yet tested on real devices, iPhone/Safari or Firefox. Check on the actual phone
  before the meeting.
