import { Platform } from 'react-native';

import { ContactForm as ContactFormNative } from './ContactForm.native';
import { ContactForm as ContactFormWeb } from './ContactForm.web';

export const ContactForm = Platform.OS === 'web' ? ContactFormWeb : ContactFormNative;
