export function authConfigured() {
  const { DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET } = process.env;
  return Boolean(DATABASE_URL && JWT_SECRET?.trim() && JWT_REFRESH_SECRET?.trim() &&
    JWT_SECRET !== JWT_REFRESH_SECRET);
}

export function unavailable() {
  return Response.json({ error: 'Account services are temporarily unavailable. Please try again later.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
