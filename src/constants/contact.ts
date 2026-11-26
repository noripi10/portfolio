export const CONTACT_APPS = [
  { value: 'hashimawarumap', label: 'はしまバス' },
  { value: 'coloringbookapp', label: '塗り絵メーカー' },
  { value: 'quizapp', label: 'my クイズ' },
  { value: 'geotask', label: 'GeoTask' },
  { value: 'handwritten', label: 'メモリス' },
  { value: 'other', label: 'その他' },
] as const;

export type ContactApp = (typeof CONTACT_APPS)[number]['value'];
