export default {
  async fetch(request) {
    const url = new URL(request.url);
    const tz = url.searchParams.get('tz') || '0';
    const urlTemplate = url.searchParams.get('url');

    if (!urlTemplate) {
      return new Response('Missing "url" parameter', { status: 400 });
    }

    const m = tz.match(/^([+-])?(\d{1,2})(?:\.(\d+))?$/);
    let offset = 0;
    if (m) {
      const sign = m[1] === '-' ? -1 : 1;
      const hours = parseInt(m[2], 10);
      let frac = 0;
      if (m[3]) {
        frac = Math.round(parseFloat('0.' + m[3]) * 60);
      }
      offset = sign * (hours * 60 + frac);
    }

    const now = new Date();
    const local = new Date(now.getTime() + offset * 60000);

    const pad = (n, len) => String(n).padStart(len, '0');
    const Y = local.getUTCFullYear();
    const M = local.getUTCMonth() + 1;
    const D = local.getUTCDate();
    const h = local.getUTCHours();
    const mi = local.getUTCMinutes();
    const s = local.getUTCSeconds();

    const tokens = {
      '{YYYY}': String(Y),
      '{YY}': String(Y).slice(-2),
      '{MM}': pad(M, 2),
      '{M}': String(M),
      '{DD}': pad(D, 2),
      '{D}': String(D),
      '{HH}': pad(h, 2),
      '{H}': String(h),
      '{mm}': pad(mi, 2),
      '{m}': String(mi),
      '{ss}': pad(s, 2),
      '{s}': String(s),
    };

    const sorted = Object.entries(tokens).sort((a, b) => b[0].length - a[0].length);
    let resolved = urlTemplate;
    for (const [token, value] of sorted) {
      resolved = resolved.split(token).join(value);
    }

    return Response.redirect(resolved, 302);
  }
};
