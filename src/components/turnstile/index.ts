import { Platform } from 'react-native';

import { Turnstile as TurnstileNative } from './Turnstile.native';
import { Turnstile as TurnstileWeb } from './Turnstile.web';

export const Turnstile = Platform.OS === 'web' ? TurnstileWeb : TurnstileNative;
