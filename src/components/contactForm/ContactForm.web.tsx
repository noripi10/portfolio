import { FormEvent, useRef, useState } from 'react';
import { useTheme } from 'expo-router/react-navigation';

import { CONTACT_APPS } from '@/constants/contact';
import { useHydrated } from '@/hooks/useHydrated';
import { Turnstile, TurnstileHandle } from '@/components/turnstile/Turnstile.web';
import './ContactForm.css';

type SubmitState = 'idle' | 'sending' | 'success' | 'error';

const ERROR_MESSAGES: Record<string, string> = {
  invalid_input: '入力内容をご確認ください。',
  turnstile_failed: '認証に失敗しました。チェックをやり直してください。',
  send_failed: '送信に失敗しました。時間をおいて再度お試しください。',
  server_misconfigured: '現在お問い合わせを受け付けられません。時間をおいてお試しください。',
};

const DEFAULT_ERROR_MESSAGE = '送信に失敗しました。時間をおいて再度お試しください。';

/** クエリの app が選択肢にあればそれを、なければ「その他」を返す */
const toContactApp = (value?: string) => (CONTACT_APPS.some((item) => item.value === value) ? value! : 'other');

/** /api/contact に送り、失敗したときだけ表示する文言を返す */
const postContact = async (payload: Record<string, string>): Promise<string | null> => {
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = (await response.json()) as { ok?: boolean; error?: string };

    if (response.ok && result.ok) return null;

    return ERROR_MESSAGES[result.error ?? ''] ?? DEFAULT_ERROR_MESSAGE;
  } catch {
    return '通信に失敗しました。時間をおいて再度お試しください。';
  }
};

export const ContactForm = ({ initialApp }: { initialApp?: string }) => {
  const theme = useTheme();
  const defaultApp = toContactApp(useHydrated() ? initialApp : undefined);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedApp, setSelectedApp] = useState<string>();
  const app = selectedApp ?? defaultApp;
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [state, setState] = useState<SubmitState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const turnstileRef = useRef<TurnstileHandle>(null);

  // トークンは1回しか使えないので、送信のたびにチェックをやり直す
  const resetTurnstile = () => {
    setTurnstileToken('');
    turnstileRef.current?.reset();
  };

  const clearForm = () => {
    setName('');
    setEmail('');
    setSelectedApp(undefined);
    setMessage('');
    setWebsite('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState('sending');
    setErrorMessage('');

    const error = await postContact({ name, email, app, message, website, turnstileToken });

    resetTurnstile();

    if (error) {
      setErrorMessage(error);
      setState('error');

      return;
    }

    clearForm();
    setState('success');
  };

  return (
    <form
      className='contact-form'
      onSubmit={handleSubmit}
      style={
        {
          '--contact-text': theme.colors.text,
          '--contact-border': theme.dark ? '#555' : '#aaa',
          '--contact-surface': theme.dark ? '#1d1d1d' : '#fff',
        } as React.CSSProperties
      }
    >
      <h1>Contact</h1>
      <p>アプリに関するご質問やご意見をお送りください。</p>

      <label>
        お名前（必須）
        <input name='name' required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
      </label>

      <label>
        メールアドレス（必須）
        <input
          name='email'
          type='email'
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>

      <label>
        対象アプリ
        <select name='app' value={app} onChange={(event) => setSelectedApp(event.target.value)}>
          {CONTACT_APPS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        お問い合わせ内容（必須）
        <textarea
          name='message'
          required
          maxLength={5000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>

      <div className='contact-honeypot' aria-hidden='true'>
        <label>
          Website
          <input
            name='website'
            tabIndex={-1}
            autoComplete='off'
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </label>
      </div>

      <div className='contact-status' role='status' aria-live='polite'>
        {state === 'success' && 'お問い合わせありがとうございます。内容を確認のうえご連絡いたします。'}
        {state === 'error' && errorMessage}
        {state === 'sending' && '送信しています…'}
      </div>

      {/* テーマを切り替えたら作り直して色を合わせる */}
      <Turnstile
        key={theme.dark ? 'dark' : 'light'}
        ref={turnstileRef}
        theme={theme.dark ? 'dark' : 'light'}
        onToken={setTurnstileToken}
        onReset={() => setTurnstileToken('')}
      />

      <button type='submit' disabled={!turnstileToken || state === 'sending'}>
        送信する
      </button>
    </form>
  );
};
