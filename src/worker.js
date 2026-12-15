/**
 * Cloudflare Worker entrypoint for CanadianCaptive.com
 *
 * - Serves all static site assets via `env.ASSETS`
 * - Handles `POST /api/submit` for site forms (Service Provider Verification,
 *   Project Brief, and Feasibility Assessment) and sends transactional
 *   notification emails to kevin@canadiancaptive.com via Cloudflare Email Service
 *   (`env.EMAIL` send_email binding).
 */

const RECIPIENT_EMAIL = 'kevin@canadiancaptive.com';
const SENDER = {
    name: 'CanadianCaptive.com',
    email: 'noreply@canadiancaptive.com'
};

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatLabel(key) {
    return String(key)
        .replace(/^_+/, '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function jsonResponse(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

async function handleFormSubmit(request, env) {
    if (!env.EMAIL || typeof env.EMAIL.send !== 'function') {
        console.error(JSON.stringify({ event: 'email_binding_missing' }));
        return jsonResponse({ ok: false, error: 'Email service binding is not configured.' }, 500);
    }

    let payload;
    try {
        payload = await request.json();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return jsonResponse({ ok: false, error: 'Invalid submission payload.' }, 400);
    }

    // Simple honeypot check
    if (payload._gotcha && String(payload._gotcha).trim() !== '') {
        return jsonResponse({ ok: true });
    }

    const submissionType = String(payload.submission_type || 'Website Inquiry').trim();
    const subject = String(payload._subject || `${submissionType} — CanadianCaptive.com`).slice(0, 180);

    const entries = Object.entries(payload)
        .filter(([key, val]) => !key.startsWith('_') && val !== undefined && val !== null && String(val).trim() !== '')
        .map(([key, val]) => [formatLabel(key), String(val).trim()]);

    if (entries.length === 0) {
        return jsonResponse({ ok: false, error: 'Submission is empty.' }, 400);
    }

    const candidateReplyTo = String(payload.corporate_email || payload.email || '').trim();
    const validReplyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateReplyTo) ? candidateReplyTo : undefined;

    const textLines = [
        subject,
        '='.repeat(Math.min(subject.length, 60)),
        '',
        ...entries.map(([label, val]) => `${label}: ${val}`),
        '',
        `Submitted at: ${new Date().toISOString()}`
    ];

    const htmlRows = entries.map(([label, val]) => `
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0c1d2a;width:34%;vertical-align:top;">${escapeHtml(label)}</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#334155;white-space:pre-wrap;vertical-align:top;">${escapeHtml(val)}</td>
        </tr>`).join('');

    const htmlBody = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#f7f9ff;font-family:Inter,Arial,sans-serif;color:#0c1d2a;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <div style="background:#223240;color:#ffffff;padding:20px 24px;">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:#ffb3ae;font-weight:700;margin-bottom:4px;">${escapeHtml(submissionType)}</div>
            <div style="font-size:18px;font-weight:700;">${escapeHtml(subject)}</div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${htmlRows}
        </table>
        <div style="padding:14px 24px;background:#f8fafc;font-size:12px;color:#64748b;">
            Sent via CanadianCaptive.com Cloudflare Email Service &bull; ${escapeHtml(new Date().toISOString())}
        </div>
    </div>
</body>
</html>`;

    const emailMessage = {
        from: SENDER,
        to: RECIPIENT_EMAIL,
        subject,
        text: textLines.join('\n'),
        html: htmlBody
    };
    if (validReplyTo) {
        emailMessage.replyTo = validReplyTo;
    }

    try {
        await env.EMAIL.send(emailMessage);
        console.log(JSON.stringify({ event: 'form_email_sent', submissionType, hasReplyTo: Boolean(validReplyTo) }));
        return jsonResponse({ ok: true });
    } catch (err) {
        console.error(JSON.stringify({
            event: 'form_email_failed',
            submissionType,
            message: err && err.message ? err.message : String(err)
        }));
        return jsonResponse({ ok: false, error: 'Failed to send notification email.' }, 502);
    }
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === '/api/submit') {
            if (request.method === 'POST') {
                return handleFormSubmit(request, env);
            }
            if (request.method === 'OPTIONS') {
                return new Response(null, {
                    status: 204,
                    headers: {
                        'Allow': 'POST, OPTIONS'
                    }
                });
            }
            return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }

        return env.ASSETS.fetch(request);
    }
};
