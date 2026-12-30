export type Status = 'draft' | 'published' | 'archived';

export type Project = {
  slug: string;
  name: string;
  status: Status;
  order: number;
  contactApp: string;
  description: string;
  url: string;
  stores: Partial<Record<'ios' | 'android' | 'chrome', string>>;
  technology: string[];
};

type Screen = {
  label: string;
  image: string;
  alt: string;
  description: string;
};

export type Showcase = {
  title: string;
  headline: [string, string];
  intro: string;
  theme?: string;
  format: 'phone' | 'poster' | 'browser';
  screens: [Screen, ...Screen[]];
  initialImage?: string;
  detailTitle: string;
  paragraphs: string[];
  note?: string;
};

export type Catalog = {
  projects: Project[];
  showcases: Record<string, Showcase>;
  policies: Record<string, { appName: string; contactApp: string; status: Status; privacy?: string; terms?: string }>;
};

// Metro がビルド対象の JSON だけを解決する。原稿や非公開の画像はここから参照しない。
export const { projects, showcases, policies } = require('portfolio:catalog') as Catalog;
