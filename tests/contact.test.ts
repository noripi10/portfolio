/// <reference types="bun-types" />
import { afterEach, beforeEach, expect, mock, spyOn, test } from 'bun:test';

import { POST } from '../api/contact';
import { listProjects } from '../scripts/projects';
import { draft } from '../scripts/test-draft';

const originalEnv = {
  TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
};

beforeEach(() => {
  process.env.TURNSTILE_SECRET_KEY = 'test-turnstile';
  process.env.RESEND_API_KEY = 'test-resend';
});

afterEach(() => {
  mock.restore();
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const submit = (app: string) =>
  POST(
    new Request('http://localhost/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        app,
        name: 'テスト',
        email: 'test@example.com',
        message: '問い合わせのテスト',
        turnstileToken: 'test-token',
      }),
    })
  );

test('下書きと未登録の問い合わせ先は外部通信の前に拒否する', async () => {
  const network = spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Unexpected network call'));
  for (const app of [draft.contactApp, 'unknown-app']) {
    const response = await submit(app);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, error: 'invalid_input' });
  }
  expect(network).not.toHaveBeenCalled();
});

test('Turnstile の検証に失敗したらメールを送らない', async () => {
  const network = spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ success: false }));
  const response = await submit('other');
  expect(response.status).toBe(403);
  expect(network).toHaveBeenCalledTimes(1);
  expect(network.mock.calls[0][0]).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
});

for (const { project } of listProjects(process.cwd()).filter(({ project }) => project.status !== 'draft')) {
  test(`${project.name}への問い合わせが正しいアプリ名で届く`, async () => {
    const network = spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('Unexpected network call'))
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(Response.json({ id: 'test-mail' }));
    const response = await submit(project.contactApp);
    expect(response.status).toBe(200);
    expect(network).toHaveBeenCalledTimes(2);
    const [url, options] = network.mock.calls[1];
    expect(url).toBe('https://api.resend.com/emails');
    expect(JSON.parse(String(options?.body))).toMatchObject({
      subject: `[${project.name}] テスト さんからのお問い合わせ`,
      reply_to: 'test@example.com',
    });
  });
}
