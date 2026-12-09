# Chandigarh café and bakery website

A configurable, statically built storefront based on the Kulhad & Co. sample. The desktop experience retains the original Three.js room. On small screens, with reduced motion, or with a browser data-saving preference, visitors choose whether to load it. The menu, story, hours and contact information are included in the HTML.

## Run and verify

Use Node.js 22 or later and npm. From the repository root:

```sh
npm ci
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. With Google Chrome installed, run `npm run test:browser` for the mobile demo, desktop room and WhatsApp handoff tests. The suite starts a temporary local server and intercepts WhatsApp navigation.

## Configure a merchant

Edit `site.json`, or copy it and set `SITE_CONFIG` to the new file path when building. Rebuild after every change.

- Set the name, headline, tagline, location, hours, story, signature and brand accent. Choose a dark accent with readable contrast against the cream background.
- Set `type` to `CafeOrCoffeeShop` or `Bakery`. Set `reservations` to false for a pickup-only bakery.
- Each menu entry has a unique ID, category (`group`), name, rupee price such as ₹95.50, and description (`desc`). Table entries use `kind: "table"` and a seat count. The illustrated room uses fixed furniture and props. Retain the sample IDs to associate products with those props. New IDs work directly from the menu without camera coordinates.
- Replace the sample address and set the merchant's optional international phone (+country code), email and HTTPS map link. Blank contact fields are omitted.
- Use the merchant's confirmed WhatsApp number, including country code and digits only. Set the public HTTPS site URL, verify prices, pickup service and hours with the merchant, then set `demo` to false. Live builds generate canonical metadata and local-business structured data. Demo builds indicate sample content, disable sending and request no indexing.

## Customer enquiries

The customer chooses a product and pickup quantity, or a reservation date, preferred local time and guest count. Continue to WhatsApp opens a prefilled draft addressed to the configured merchant. The customer sends it in WhatsApp and the merchant replies to confirm. The site has no order database, table inventory, payment processing or automatic acknowledgement.

## Deploy

Import the repository into Vercel. The checked-in configuration runs `npm run build` and publishes `dist/`. Other static hosts can publish the same directory. Deploy at the domain in the merchant configuration. Before launch, review the storefront on the merchant's phone and verify the WhatsApp recipient and wording with them.

## Three-package sales demo

After building, open `/samples/` on the same domain. The top controls select one of five Chandigarh prospects and one of three proposed setup packages. The URL remembers both selections (for example, `/samples/#mansar/signature`). Menu includes a filterable, printable counter card and a pairing explorer. Enquiry includes item search, a quantity estimate and a guided WhatsApp draft. Signature includes an occasion planner, scalable suggested quantities, an editable multi-item selection and a downloadable event brief. Cafés also have a table enquiry form. All drafts remain on the device. Names identify prospective outlets; food prices, photos and menus are illustrative.

The generated `dist/samples/index.html` is self-contained and can also be presented offline. Edit `showroom/app.js` for package and outlet data and `showroom/site.css` for the three designs.
