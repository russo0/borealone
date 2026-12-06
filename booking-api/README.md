# Boreal One booking request API

This Cloudflare Worker receives private Aurora Chase requests and Yellow Aurora House stay requests from `borealone.com`, verifies Turnstile, and sends a detailed email to `info@borealone.com`. It also sends the guest a receipt that makes clear the request is not a confirmed booking.

## Private tour date controls

See [TOURS.md](./TOURS.md) for the Portuguese operator guide. From this directory, use `npm run tours -- bloquear 27.12.2026`, `npm run tours -- liberar 27.12.2026`, or `npm run tours -- listar`. Each command uses the operator's existing Wrangler/Cloudflare login and modifies the private D1 database directly. The pinned Wrangler version is fetched from npm if needed. No admin page, write endpoint, password or token is published.

The `TOUR_CALENDAR_DB` D1 binding holds a `tour_blocks` table, initialized once with `npx wrangler d1 execute borealone-tour-calendar --remote --file schema.sql --yes`. The database contains dates and creation timestamps only. Blocks apply to the departure date for all tour lengths and departure areas; house stays remain independent. Requests do not create automatic blocks. After confirming an outside booking, the operator blocks its date explicitly.

`GET /api/tour-availability` is public and read-only, returning only future/current blocked dates. It and booking responses use `Cache-Control: no-store`. The calendar and request form disable blocked dates and refresh availability when returning to a tab. The server checks the primary database again before accepting a tour request, so stale pages or direct form links cannot bypass a block. Unavailable dates return `409 DATE_UNAVAILABLE` before Turnstile or email delivery. Database outages return `503 AVAILABILITY_UNAVAILABLE` and temporarily stop tour requests rather than ignoring blocks. House requests continue independently.

Deploy the Worker before publishing the two updated tour pages and `book/shared/tour-availability.js`. Later date changes need only the CLI command, with no code push or Worker deployment.

## Yellow Aurora House requests

The house calendar at `/yellow-aurora-house/#stay-request` selects arrival, departure, guests (1–4, including children) and pets. It opens `/book/stay-request/` with those fields prefilled. That form uses the same endpoint and existing Resend and Turnstile credentials, with `service: "stay"`. The original Aurora form is unchanged and works without a service field.

Stay dates are validated on both client and server against the current date in Sweden. Departure must follow arrival; nights are calendar days, independent of daylight saving time. The pet policy is 250 SEK or EUR 25 per pet, per stay. No nightly rates are invented or charged by this form.

The house form and guest receipt support English, Brazilian Portuguese, Swedish and German. The page's selected language controls the receipt (`locale`), while personal contact remains in English or Portuguese (`language`). Owner emails clearly identify a stay request and remind the host to check all calendars before confirming.

House availability lives in the `house_blocks` table of the same D1 database. A scheduled trigger (minute 17 of every hour) downloads the Booking.com export link from the secret `BOOKING_ICAL_URL` and replaces the `booking` rows; a failed or non-calendar download keeps the previous rows. Direct bookings are blocked by the operator with `npm run casa` (rows with source `manual`). `GET /api/house-availability` returns the booked nights, stay requests that overlap one get `409 DATE_UNAVAILABLE`, and `GET /api/house-calendar.ics` exports the manual blocks for Booking.com to import. If the database is unavailable, stay requests still go through and the owner email says the dates were not checked. No payments are taken. See [CASA.md](./CASA.md) for the Portuguese operator guide.

Deploy this Worker update **before** pushing the new website files:

```sh
cd booking-api
npm test
npx wrangler deploy
```

Then push the website as usual. Existing Worker routes, sending domain, recipient and secrets do not need to change. `/book/stay-request/` remains `noindex,nofollow` and is not added to the sitemap.

## One-time setup

1. Create a free Resend account and verify `borealone.com` as a sending domain. Use the DNS records Resend provides in Cloudflare.
2. In Cloudflare Turnstile, create a managed widget for `borealone.com` and `www.borealone.com`.
3. Add the public Turnstile site key to the booking page. It is safe to expose in the page source.
4. Keep the Resend API key and Turnstile secret out of Git. Add them to the Worker as Cloudflare secrets:

   ```sh
   cd booking-api
   npx wrangler login
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler deploy
   ```

`wrangler.toml` deploys the Worker for these paths:

- `https://borealone.com/api/booking-request`
- `https://www.borealone.com/api/booking-request`
- `https://borealone.com/api/tour-availability`
- `https://www.borealone.com/api/tour-availability`

The sender is `Boreal One Bookings <bookings@borealone.com>` and replies go to `info@borealone.com`. Change the two non-secret values in `wrangler.toml` if a different sender is preferred.

## Security notes

- Booking submissions only accept origins from Boreal One. Availability can also be read without an Origin header and has no public write operation.
- Turnstile is mandatory before an email is sent.
- The Worker does not log booking details or write secrets into the repository.
- Tour blocks are changed through authenticated Cloudflare commands, never through the public Worker.
