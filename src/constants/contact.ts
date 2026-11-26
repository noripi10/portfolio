export const CONTACT_APPS = [
  { value: 'hashima-bus', label: 'はしまバス' },
  { value: 'coloring-book', label: '塗り絵メーカー' },
  { value: 'other', label: 'その他' },
] as const;

export type ContactApp = (typeof CONTACT_APPS)[number]['value'];
