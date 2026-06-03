const CONTACT_TO_EMAIL = 'art.arraystudio@gmail.com';

const redirectToContact = (request: { url: string }, search: string) => {
  const url = new URL('/contact/', request.url);
  url.search = search;
  return Response.redirect(url.toString(), 303);
};

const clean = (value: unknown, maxLength: number) =>
  String(value ?? '').trim().slice(0, maxLength);

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

export const onRequestPost = async ({ request, env }: any) => {
  const formData = await request.formData();
  const bindings = env ?? {};

  if (clean(formData.get('botcheck'), 100)) {
    return redirectToContact(request, '?sent=1');
  }

  const name = clean(formData.get('name'), 120);
  const email = clean(formData.get('email'), 160);
  const description = clean(formData.get('description'), 4000);
  const apiKey = clean(bindings.RESEND_API_KEY, 300);
  const fromEmail = clean(bindings.CONTACT_FROM_EMAIL, 200);
  const toEmail = clean(bindings.CONTACT_TO_EMAIL, 200) || CONTACT_TO_EMAIL;

  if (!name || !email || !description || !email.includes('@')) {
    return redirectToContact(request, '?error=invalid');
  }

  if (!apiKey || !fromEmail) {
    return redirectToContact(request, '?error=config');
  }

  const submittedAt = new Date().toISOString();
  const subject = `New Array Studio inquiry from ${name}`;
  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Submitted: ${submittedAt}`,
    '',
    description,
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: email,
      subject,
      text,
      html: `
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Submitted:</strong> ${escapeHtml(submittedAt)}</p>
        <p>${escapeHtml(description).replace(/\n/g, '<br>')}</p>
      `,
    }),
  });

  if (!response.ok) {
    return redirectToContact(request, '?error=send');
  }

  return redirectToContact(request, '?sent=1');
};
