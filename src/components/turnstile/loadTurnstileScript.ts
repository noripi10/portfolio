let turnstileScriptPromise: Promise<void> | undefined;

export const loadTurnstileScript = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Turnstile is only available in a browser'));
  }

  if (window.turnstile) {
    return Promise.resolve();
  }

  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector<HTMLScriptElement>('script[data-turnstile-script]');
      const script = existingScript ?? document.createElement('script');

      const handleLoad = () => resolve();
      const handleError = () => {
        turnstileScriptPromise = undefined;
        reject(new Error('Turnstile script failed to load'));
      };

      if (window.turnstile) {
        resolve();
        return;
      }

      script.addEventListener('load', handleLoad, { once: true });
      script.addEventListener('error', handleError, { once: true });

      if (!existingScript) {
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.dataset.turnstileScript = 'true';
        document.head.appendChild(script);
      }
    });
  }

  return turnstileScriptPromise;
};
