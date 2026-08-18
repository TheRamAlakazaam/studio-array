import { clean, escapeHtml, sendResendEmail } from './_lib';

const CONTACT_TO_EMAIL = 'art.arraystudio@gmail.com';
const MIN_WORK_IMAGES = 5;
const MAX_WORK_IMAGES = 7;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 30 * 1024 * 1024;

const redirectToCall = (request: { url: string }, slug: string, search: string) => {
  const safeSlug = /^[a-z0-9-]+$/.test(slug) ? slug : '';
  const path = safeSlug ? `/public-art/open-calls/${safeSlug}/` : '/public-art/open-calls/';
  const url = new URL(path, request.url);
  url.search = search;
  return Response.redirect(url.toString(), 303);
};

const bytesToBase64 = (bytes: ArrayBuffer) => {
  const view = new Uint8Array(bytes);
  let binary = '';
  const chunkSize = 0x8000;

  for (let offset = 0; offset < view.length; offset += chunkSize) {
    binary += String.fromCharCode(...view.subarray(offset, offset + chunkSize));
  }

  return btoa(binary);
};

const isPdf = (file: File) =>
  file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

export const onRequestPost = async ({ request, env, waitUntil }: any) => {
  const formData = await request.formData();
  const bindings = env ?? {};
  const slug = clean(formData.get('slug'), 200);

  if (clean(formData.get('botcheck'), 100)) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&sent=1`);
  }

  const callTitle = clean(formData.get('callTitle'), 200) || 'Open Call';
  const artistName = clean(formData.get('artistName'), 120);
  const legalName = clean(formData.get('legalName'), 120);
  const email = clean(formData.get('email'), 160);
  const biography = clean(formData.get('biography'), 4000);
  const artistStatement = clean(formData.get('artistStatement'), 4000);

  if (!artistName || !legalName || !email || !email.includes('@') || !biography || !artistStatement) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&error=invalid`);
  }

  const workImages = formData.getAll('workImages').filter((file: unknown): file is File => file instanceof File && file.size > 0);
  const workDetails = formData.get('workDetails');

  if (workImages.length < MIN_WORK_IMAGES || workImages.length > MAX_WORK_IMAGES) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&error=invalid`);
  }

  if (!(workDetails instanceof File) || workDetails.size === 0 || !isPdf(workDetails)) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&error=invalid`);
  }

  if (workImages.some((file) => file.size > MAX_FILE_BYTES) || workDetails.size > MAX_PDF_BYTES) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&error=files`);
  }

  const totalBytes = workImages.reduce((sum, file) => sum + file.size, 0) + workDetails.size;

  if (totalBytes > MAX_TOTAL_BYTES) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&error=files`);
  }

  const apiKey = clean(bindings.RESEND_API_KEY, 300);
  const fromEmail = clean(bindings.CONTACT_FROM_EMAIL, 200);
  const toEmail = clean(bindings.CONTACT_TO_EMAIL, 200) || CONTACT_TO_EMAIL;

  if (!apiKey || !fromEmail) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&error=config`);
  }

  const imageAttachments = await Promise.all(
    workImages.map(async (file, index) => ({
      filename: `work-${index + 1}-${file.name || 'image'}`,
      content: bytesToBase64(await file.arrayBuffer()),
    })),
  );

  const pdfAttachment = {
    filename: workDetails.name || 'work-titles-and-descriptions.pdf',
    content: bytesToBase64(await workDetails.arrayBuffer()),
  };

  const attachments = [...imageAttachments, pdfAttachment];

  const submittedAt = new Date().toISOString();
  const subject = `New open call application: ${callTitle} — ${artistName}`;

  const text = [
    `Open call: ${callTitle}`,
    `Artist name: ${artistName}`,
    `Legal name: ${legalName}`,
    `Email: ${email}`,
    `Submitted: ${submittedAt}`,
    '',
    'Biography:',
    biography,
    '',
    'Artist statement:',
    artistStatement,
    '',
    `Works: ${workImages.length} images attached, titles and descriptions in the attached PDF.`,
  ].join('\n');

  const html = `
    <p><strong>Open call:</strong> ${escapeHtml(callTitle)}</p>
    <p><strong>Artist name:</strong> ${escapeHtml(artistName)}</p>
    <p><strong>Legal name:</strong> ${escapeHtml(legalName)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Submitted:</strong> ${escapeHtml(submittedAt)}</p>
    <p><strong>Biography:</strong><br>${escapeHtml(biography).replace(/\n/g, '<br>')}</p>
    <p><strong>Artist statement:</strong><br>${escapeHtml(artistStatement).replace(/\n/g, '<br>')}</p>
    <p><strong>Works:</strong> ${workImages.length} images attached, titles and descriptions in the attached PDF.</p>
  `;

  const response = await sendResendEmail(apiKey, {
    from: fromEmail,
    to: [toEmail],
    reply_to: email,
    subject,
    text,
    html,
    attachments,
  });

  if (!response.ok) {
    return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&error=send`);
  }

  // Best-effort confirmation to the applicant. Sent in the background (via waitUntil)
  // so it never adds to the response time — the studio notification above is what
  // actually needs to succeed before we redirect. Failures here are logged (visible
  // in `wrangler pages deployment tail` / the Cloudflare dashboard Functions logs)
  // instead of being silently swallowed, since Resend can reject a recipient (e.g. a
  // sending domain that isn't verified yet only allows delivery to the account's own
  // address) without the fetch itself throwing.
  const confirmation = sendResendEmail(apiKey, {
    from: fromEmail,
    to: [email],
    reply_to: toEmail,
    subject: `We received your application — ${callTitle}`,
    text: [
      `Hi ${artistName},`,
      '',
      `Thanks for applying to ${callTitle}. We've received your submission and will be in touch once review begins.`,
      '',
      '— Array Studio',
    ].join('\n'),
    html: `
      <p>Hi ${escapeHtml(artistName)},</p>
      <p>Thanks for applying to ${escapeHtml(callTitle)}. We've received your submission and will be in touch once review begins.</p>
      <p>— Array Studio</p>
    `,
  })
    .then(async (res) => {
      if (!res.ok) {
        console.error('open-call-submit: confirmation email failed', res.status, await res.text());
      }
    })
    .catch((err) => {
      console.error('open-call-submit: confirmation email threw', err);
    });

  if (typeof waitUntil === 'function') {
    waitUntil(confirmation);
  } else {
    await confirmation;
  }

  return redirectToCall(request, slug, `?call=${encodeURIComponent(slug)}&sent=1`);
};
