import { auroraForecast } from './aurora-forecast.js';
import { blockedHouseNights, houseCalendarIcs, houseStayBlocked, syncBookingCalendar } from './house-calendar.js';
import { validateStayRequest, stayOwnerEmail, stayGuestEmail, stayGuestSubject } from './stay-request.js';
import { blockedTourDates, tourDateBlocked } from './tour-availability.js';

const ALLOWED_ORIGINS = new Set([
  'https://borealone.com',
  'https://www.borealone.com'
]);

const EXPERIENCES = new Set([
  'Private Aurora Chase, up to 3 hours',
  'Private Aurora Chase, up to 6 hours'
]);

const LOCATIONS = new Set([
  'Överkalix',
  'Kiruna or another area',
  // Accepted for a while so that pages cached before the change still work.
  'Kiruna, selected partner date'
]);

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(origin)
    }
  });
}

function cleanText(value, maxLength) {
  return typeof value === 'string'
    ? value.replace(/\s+/g, ' ').trim().slice(0, maxLength)
    : '';
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateRequest(payload) {
  const request = {
    experience: cleanText(payload.experience, 80),
    date: cleanText(payload.date, 10),
    guests: Number.parseInt(payload.guests, 10),
    location: cleanText(payload.location, 60),
    stay: cleanText(payload.stay, 300),
    name: cleanText(payload.name, 120),
    email: cleanText(payload.email, 254),
    phone: cleanText(payload.phone, 60),
    language: cleanText(payload.language, 40),
    notes: cleanText(payload.notes, 2000)
  };

  if (!EXPERIENCES.has(request.experience)) return null;
  if (!isValidDate(request.date)) return null;
  if (![1, 2, 3, 4].includes(request.guests)) return null;
  if (!LOCATIONS.has(request.location)) return null;
  if (request.stay.length < 2 || request.name.length < 2 || request.phone.length < 5) return null;
  if (!isEmail(request.email)) return null;
  return request;
}

async function verifyTurnstile(token, request, secret) {
  if (!token || !secret) return false;
  const formData = new FormData();
  formData.append('secret', secret);
  formData.append('response', token);
  const clientIp = request.headers.get('CF-Connecting-IP');
  if (clientIp) formData.append('remoteip', clientIp);

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: formData
  });
  if (!response.ok) {
    console.warn('Turnstile Siteverify returned an HTTP error', response.status);
    return false;
  }
  const result = await response.json();
  if (result.success !== true) {
    console.warn('Turnstile verification failed', result['error-codes'] || []);
  }
  return result.success === true;
}

function bookingEmail(request, requestId) {
  return [
    'New private Aurora Chase request',
    '',
    `Reference: ${requestId}`,
    `Experience: ${request.experience}`,
    `Preferred date: ${request.date}`,
    `Guests: ${request.guests}`,
    `Departure area: ${request.location}`,
    `Staying at: ${request.stay}`,
    '',
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    `Phone / WhatsApp: ${request.phone}`,
    `Preferred language: ${request.language || 'Not stated'}`,
    '',
    `Notes: ${request.notes || 'None'}`
  ].join('\n');
}

function guestEmail(request, requestId) {
  if (request.language === 'Português') {
    return [
      `Olá ${request.name},`,
      '',
      'Recebemos sua solicitação para uma Caçada Privativa de Aurora.',
      '',
      `Referência: ${requestId}`,
      `Data preferida: ${request.date}`,
      `Experiência: ${request.experience}`,
      `Participantes: ${request.guests}`,
      `Área de saída: ${request.location}`,
      '',
      'Esta ainda não é uma reserva confirmada. Vou verificar pessoalmente a previsão, a rota e a disponibilidade. Se a noite for adequada, entrarei em contato com os detalhes finais e um link seguro para pagamento.',
      '',
      'A Aurora é um fenômeno natural. O clima e a visibilidade nunca podem ser garantidos.',
      '',
      'Atenciosamente,',
      'Alex',
      'Boreal One AB'
    ].join('\n');
  }

  return [
    `Hello ${request.name},`,
    '',
    'Your request for a private Aurora Chase has been received.',
    '',
    `Reference: ${requestId}`,
    `Preferred date: ${request.date}`,
    `Experience: ${request.experience}`,
    `Guests: ${request.guests}`,
    `Departure area: ${request.location}`,
    '',
    'This is not a confirmed booking yet. I will check the forecast, route, and availability personally, then contact you with the final details and payment link if the night is suitable.',
    '',
    'The Aurora is a natural phenomenon. Weather and visibility can never be guaranteed.',
    '',
    'Best regards,',
    'Alex',
    'Boreal One AB'
  ].join('\n');
}

function guestEmailSubject(request, requestId) {
  return request.language === 'Português'
    ? `Recebemos sua solicitação de Caçada Privativa de Aurora | ${requestId}`
    : `We received your Aurora Chase request | ${requestId}`;
}

async function sendEmail(apiKey, email) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(email)
  });
  if (!response.ok) {
    const details = await response.json().catch(() => null);
    console.error(
      'Resend email delivery failed',
      response.status,
      details?.name || 'Unknown error',
      details?.message || ''
    );
  }
  return response.ok;
}

export default {
  async scheduled(controller, env, context) {
    context.waitUntil(syncBookingCalendar(env).then(result => {
      if (!result.ok) console.error('Booking.com calendar sync skipped:', result.reason);
    }).catch(() => console.error('Booking.com calendar sync failed')));
  },

  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const pathname = new URL(request.url).pathname;
    if (pathname === '/api/house-calendar.ics') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
      try {
        return new Response(await houseCalendarIcs(env), {
          headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' }
        });
      } catch {
        console.error('Unable to build the house calendar');
        return new Response('Calendar unavailable', { status: 503 });
      }
    }
    if (pathname === '/api/aurora-forecast') {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 });
      const cache = globalThis.caches?.default;
      const key = new Request('https://borealone.com/api/aurora-forecast');
      const cached = cache && await cache.match(key);
      if (cached) return cached;
      try {
        const response = new Response(JSON.stringify(await auroraForecast()), {
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=120', 'Access-Control-Allow-Origin': '*' }
        });
        if (cache) await cache.put(key, response.clone());
        return response;
      } catch {
        console.error('Unable to build the aurora forecast');
        return new Response(JSON.stringify({ ok: false }), { status: 503, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
      }
    }
    if (pathname === '/api/house-availability') {
      if (origin && !ALLOWED_ORIGINS.has(origin)) return new Response('Forbidden', { status: 403 });
      const responseOrigin = origin || 'https://borealone.com';
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(responseOrigin) });
      if (request.method !== 'GET') return json({ ok: false, error: 'Method not allowed' }, 405, responseOrigin);
      try {
        return json({ ok: true, blockedNights: await blockedHouseNights(env) }, 200, responseOrigin);
      } catch {
        console.error('Unable to read house availability');
        return json({ ok: false, code: 'AVAILABILITY_UNAVAILABLE' }, 503, responseOrigin);
      }
    }
    if (new URL(request.url).pathname === '/api/tour-availability') {
      if (origin && !ALLOWED_ORIGINS.has(origin)) return new Response('Forbidden', { status: 403 });
      const responseOrigin = origin || 'https://borealone.com';
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(responseOrigin) });
      if (request.method !== 'GET') return json({ ok: false, error: 'Method not allowed' }, 405, responseOrigin);
      try {
        return json({ ok: true, blockedDates: await blockedTourDates(env) }, 200, responseOrigin);
      } catch {
        console.error('Unable to read tour availability');
        return json({ ok: false, code: 'AVAILABILITY_UNAVAILABLE' }, 503, responseOrigin);
      }
    }
    if (!origin || !ALLOWED_ORIGINS.has(origin)) {
      return new Response('Forbidden', { status: 403 });
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'POST') {
      return json({ ok: false, error: 'Method not allowed' }, 405, origin);
    }
    if (!request.headers.get('Content-Type')?.includes('application/json')) {
      return json({ ok: false, error: 'Unsupported content type' }, 415, origin);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ ok: false, error: 'Invalid request' }, 400, origin);
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return json({ ok: false, error: 'Invalid request' }, 400, origin);
    }

    if (payload.website) {
      return json({ ok: true }, 200, origin);
    }

    const service = payload.service || 'aurora';
    if (!['aurora', 'stay'].includes(service)) {
      return json({ ok: false, error: 'Invalid service' }, 400, origin);
    }
    const isStay = service === 'stay';
    const booking = isStay ? validateStayRequest(payload) : validateRequest(payload);
    if (!booking) {
      return json({ ok: false, error: 'Invalid booking details' }, 400, origin);
    }

    if (isStay) {
      try {
        if (await houseStayBlocked(env, booking.checkIn, booking.checkOut)) {
          return json({ ok: false, code: 'DATE_UNAVAILABLE' }, 409, origin);
        }
        booking.availabilityChecked = true;
      } catch {
        // The host confirms every stay personally, so a calendar outage does not stop requests.
        console.error('Unable to check house availability');
        booking.availabilityChecked = false;
      }
    } else {
      try {
        if (await tourDateBlocked(env, booking.date)) {
          return json({ ok: false, code: 'DATE_UNAVAILABLE' }, 409, origin);
        }
      } catch {
        console.error('Unable to check tour availability');
        return json({ ok: false, code: 'AVAILABILITY_UNAVAILABLE' }, 503, origin);
      }
    }

    const isHuman = await verifyTurnstile(payload.turnstileToken, request, env.TURNSTILE_SECRET);
    if (!isHuman) {
      return json({ ok: false, error: 'Verification failed' }, 400, origin);
    }

    if (!env.RESEND_API_KEY) {
      return json({ ok: false, error: 'Email delivery is not configured' }, 503, origin);
    }

    const requestId = `${isStay ? 'YAH-' : ''}${crypto.randomUUID().split('-')[0].toUpperCase()}`;
    const from = env.BOOKING_FROM || 'Boreal One Bookings <bookings@borealone.com>';
    const recipient = env.BOOKING_RECIPIENT || 'info@borealone.com';

    const delivered = await sendEmail(env.RESEND_API_KEY, {
      from,
      to: [recipient],
      reply_to: booking.email,
      subject: isStay
        ? `Yellow Aurora House request | ${booking.checkIn} to ${booking.checkOut} | ${booking.name}`
        : `Aurora Chase request | ${booking.date} | ${booking.name}`,
      text: isStay ? stayOwnerEmail(booking, requestId) : bookingEmail(booking, requestId)
    });

    if (!delivered) {
      return json({ ok: false, error: 'Unable to deliver request' }, 502, origin);
    }

    await sendEmail(env.RESEND_API_KEY, {
      from,
      to: [booking.email],
      reply_to: recipient,
      subject: isStay ? stayGuestSubject(booking, requestId) : guestEmailSubject(booking, requestId),
      text: isStay ? stayGuestEmail(booking, requestId) : guestEmail(booking, requestId)
    });

    return json({ ok: true, requestId }, 200, origin);
  }
};

