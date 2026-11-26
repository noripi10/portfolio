import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

import { loadTurnstileScript } from './loadTurnstileScript';

export type TurnstileHandle = {
  reset: () => void;
};

type TurnstileProps = {
  onToken: (token: string) => void;
  onReset: () => void;
  theme: 'light' | 'dark';
};

export const Turnstile = forwardRef<TurnstileHandle, TurnstileProps>(({ onToken, onReset, theme }, ref) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const callbacksRef = useRef({ onToken, onReset });

  // render 時に渡したコールバックが古くならないよう、最新を ref に入れておく
  callbacksRef.current = { onToken, onReset };

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetIdRef.current) {
        window.turnstile?.reset(widgetIdRef.current);
      }
    },
  }));

  useEffect(() => {
    let active = true;

    loadTurnstileScript()
      .then(() => {
        if (!active || !elementRef.current || !window.turnstile) {
          return;
        }

        widgetIdRef.current = window.turnstile.render(elementRef.current, {
          sitekey: process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY,
          language: 'ja',
          theme,
          callback: (token) => callbacksRef.current.onToken(token),
          'expired-callback': () => callbacksRef.current.onReset(),
          'error-callback': () => callbacksRef.current.onReset(),
        });
      })
      .catch(() => callbacksRef.current.onReset());

    return () => {
      active = false;

      if (widgetIdRef.current) {
        window.turnstile?.remove(widgetIdRef.current);
        widgetIdRef.current = undefined;
      }
    };
  }, []);

  return <div ref={elementRef} />;
});
