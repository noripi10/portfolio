import { projects } from './development/catalog';

export const CONTACT_APPS = [
  ...projects.map(({ contactApp, name }) => ({ value: contactApp, label: name })),
  { value: 'other', label: 'その他' },
];
