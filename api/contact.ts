// Vercel の関数は Metro を通らないため、公開用の選択肢だけを読み込む。
const CONTACT_APPS = require('../.generated/contacts.json') as { value: string; label: string }[];

type ContactBody = {
  name?: unknown;
  email?: unknown;
  app?: unknown;
  message?: unknown;
  website?: unknown;
  turnstileToken?: unknown;
};

/** 入力チェックを通ったあとの問い合わせ内容 */
type ContactInput = {
  name: string;
  email: string;
  app: string;
  message: string;
  turnstileToken: string;
};

const MAIL_FROM = 'noripi10.dev お問い合わせ <contact@noripi10.dev>';

const MAIL_TO = 'support@noripi10.dev';

const jsonResponse = (status: number, body: { ok: boolean; error?: string }) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const isFilled = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;

/** 必須・長さ・形式・アプリの値を確かめ、問題なければ型の付いた内容を返す */
const parseInput = (body: ContactBody): ContactInput | null => {
  const { name, email, app, message, turnstileToken } = body;

  if (!isFilled(name, 100) || !isFilled(email, 254) || !isEmail(email)) return null;

  if (typeof app !== 'string' || !CONTACT_APPS.some((item) => item.value === app)) return null;

  if (!isFilled(message, 5000) || !isFilled(turnstileToken, 2048)) return null;

  return { name, email, app, message, turnstileToken };
};

const appLabel = (value: string) => CONTACT_APPS.find((app) => app.value === value)?.label ?? '';

/** 件名に入れる名前から、改行などの制御文字を取り除く */
const cleanSubjectName = (value: string) =>
  Array.from(value, (character) => {
    const code = character.charCodeAt(0);

    return code < 32 || code === 127 ? ' ' : character;
  })
    .join('')
    .trim();

/** 送信者の IP（Vercel が付ける x-forwarded-for の先頭） */
const getRemoteIp = (request: Request) => request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();

/** Cloudflare に Turnstile のトークンを問い合わせ、通ったら true */
const verifyTurnstile = async ({
  formToken,
  secret,
  remoteIp,
}: {
  formToken: string;
  secret: string;
  remoteIp?: string;
}) => {
  const form = new URLSearchParams({ response: formToken, secret });

  if (remoteIp) {
    form.set('remoteip', remoteIp);
  }

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    const result = (await response.json()) as { success?: boolean };

    return result.success === true;
  } catch {
    return false;
  }
};

const buildMailText = ({ input, userAgent }: { input: ContactInput; userAgent: string }) => {
  const sentAt = new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    dateStyle: 'long',
    timeStyle: 'medium',
  }).format(new Date());

  return [
    `お名前: ${cleanSubjectName(input.name)}`,
    `メールアドレス: ${input.email}`,
    `対象アプリ: ${appLabel(input.app)}`,
    `送信日時: ${sentAt}`,
    `User-Agent: ${userAgent}`,
    '',
    'お問い合わせ内容:',
    input.message,
  ].join('\n');
};

/** Resend で support@ に送る。送れたら true（ログには個人情報を出さない） */
const sendMail = async ({ input, apiKey, userAgent }: { input: ContactInput; apiKey: string; userAgent: string }) => {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: MAIL_TO,
        reply_to: input.email,
        subject: `[${appLabel(input.app)}] ${cleanSubjectName(input.name)} さんからのお問い合わせ`,
        text: buildMailText({ input, userAgent }),
      }),
    });

    if (!response.ok) {
      console.error(`Resend request failed: status ${response.status}`);
    }

    return response.ok;
  } catch {
    console.error('Resend request failed: network error');

    return false;
  }
};

export async function POST(request: Request): Promise<Response> {
  let body: ContactBody;

  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return jsonResponse(400, { ok: false, error: 'invalid_json' });
  }

  // ダミー欄に値があれば bot とみなし、送らずに成功を返す
  if (typeof body.website === 'string' && body.website.length > 0) {
    return jsonResponse(200, { ok: true });
  }

  const input = parseInput(body);

  if (!input) {
    return jsonResponse(400, { ok: false, error: 'invalid_input' });
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  const apiKey = process.env.RESEND_API_KEY;

  if (!secret || !apiKey) {
    return jsonResponse(500, { ok: false, error: 'server_misconfigured' });
  }

  const passed = await verifyTurnstile({
    formToken: input.turnstileToken,
    secret,
    remoteIp: getRemoteIp(request),
  });

  if (!passed) {
    return jsonResponse(403, { ok: false, error: 'turnstile_failed' });
  }

  const sent = await sendMail({
    input,
    apiKey,
    userAgent: request.headers.get('user-agent') ?? '不明',
  });

  if (!sent) {
    return jsonResponse(502, { ok: false, error: 'send_failed' });
  }

  return jsonResponse(200, { ok: true });
}
