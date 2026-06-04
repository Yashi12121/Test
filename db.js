import {
  ensureSchema,
  fail,
  json,
  makeKey,
  ok,
  publicRow,
  readBody,
  requirePassword,
  sql
} from '../lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return fail(res, 405, 'error', 'POST required.');
  }

  try {
    await ensureSchema();
    const input = await readBody(req);

    if (!requirePassword(input)) {
      return fail(res, 403, 'error', 'Wrong admin password.');
    }

    const action = String(input.action || 'list').trim().toLowerCase();

    if (action === 'list') {
      await expireOldKeys();
      const rows = await sql()`SELECT * FROM licenses ORDER BY id DESC LIMIT 1000`;
      return json(res, 200, {
        ok: true,
        message: 'OK',
        server_time: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        licenses: rows.map(publicRow)
      });
    }

    if (action === 'create') {
      const unlimited = Boolean(input.unlimited);
      const days = clamp(input.days, 0, 3650);
      const hours = clamp(input.hours, 0, 23);
      const minutes = clamp(input.minutes, 0, 59);
      const durationMinutes = days * 1440 + hours * 60 + minutes;
      if (!unlimited && durationMinutes < 1) {
        return fail(res, 400, 'error', 'Duration must be at least 1 minute.');
      }

      const count = clamp(input.count, 1, 100);
      const notes = String(input.notes || '').trim().slice(0, 300);
      const created = [];

      for (let i = 0; i < count; i++) {
        let inserted = false;
        for (let attempt = 0; attempt < 8 && !inserted; attempt++) {
          const key = makeKey();
          try {
            await sql()`
              INSERT INTO licenses (license_key, duration_minutes, unlimited, status, notes)
              VALUES (${key}, ${unlimited ? 0 : durationMinutes}, ${unlimited}, 'new', ${notes})
            `;
            created.push(key);
            inserted = true;
          } catch (error) {
            if (!String(error.message || '').includes('duplicate')) throw error;
          }
        }

        if (!inserted) {
          return fail(res, 500, 'error', 'Could not create unique key.');
        }
      }

      return json(res, 200, { ok: true, message: 'Key created.', created });
    }

    const id = Number(input.id || 0);
    if (!Number.isInteger(id) || id <= 0) {
      return fail(res, 400, 'error', 'Invalid license id.');
    }

    if (action === 'expire') {
      await sql()`
        UPDATE licenses
        SET status = 'expired', unlimited = FALSE, expires_at = NOW() - INTERVAL '1 second'
        WHERE id = ${id}
      `;
      return ok(res, 'Key expired.');
    }

    if (action === 'revoke') {
      await sql()`UPDATE licenses SET status = 'revoked' WHERE id = ${id}`;
      return ok(res, 'Key revoked.');
    }

    if (action === 'reset_machine') {
      await sql()`
        UPDATE licenses
        SET status = 'new',
            machine_id = NULL,
            activated_at = NULL,
            expires_at = NULL,
            last_seen_at = NULL
        WHERE id = ${id}
      `;
      return ok(res, 'Machine binding reset.');
    }

    if (action === 'delete') {
      await sql()`DELETE FROM licenses WHERE id = ${id}`;
      return ok(res, 'Key deleted.');
    }

    return fail(res, 400, 'error', 'Unknown action.');
  } catch (error) {
    return fail(res, 500, 'error', error.message || 'Server error.');
  }
}

async function expireOldKeys() {
  await sql()`
    UPDATE licenses
    SET status = 'expired'
    WHERE unlimited = FALSE
      AND expires_at IS NOT NULL
      AND expires_at < NOW()
      AND status <> 'revoked'
  `;
}

function clamp(value, min, max) {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}
