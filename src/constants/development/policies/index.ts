import type { ContactApp } from '@/constants/contact';

import * as geotask from './geotask';
import * as hashimaBus from './hashima-bus';
import * as memoris from './memoris';
import * as nurieMaker from './nurie-maker';
import { simplePrivacy } from './simple-privacy';
import { simpleTerms } from './simple-terms';

export type PolicyKind = 'privacy' | 'terms';

export const POLICY_LABELS: Record<PolicyKind, string> = {
  privacy: 'プライバシーポリシー',
  terms: '利用規約',
};

type AppPolicies = {
  appName: string;
  /** お問い合わせフォームで最初に選んでおくアプリ */
  contactApp?: ContactApp;
} & Partial<Record<PolicyKind, string>>;

/**
 * キーは URL の一部になる（/development/<key>/privacy など）。
 * ストアに登録した URL が変わってしまうので、一度公開したキーは変えないこと。
 */
export const APP_POLICIES: Record<string, AppPolicies> = {
  'hashima-bus': {
    appName: 'はしまバス',
    contactApp: 'hashimawarumap',
    privacy: hashimaBus.privacy,
    terms: hashimaBus.terms,
  },
  'nurie-maker': {
    appName: '塗り絵メーカー',
    contactApp: 'coloringbookapp',
    privacy: nurieMaker.privacy,
    terms: nurieMaker.terms,
  },
  'my-quiz': {
    appName: 'my クイズ',
    contactApp: 'quizapp',
    privacy: simplePrivacy({
      dataHandling:
        '本アプリでは、スマホの音声録音機能を利用していますが、目的はクイズへの回答するためであり、音声データはクイズ問題終了後ローカル及びクラウド上に保存はしておりません。',
    }),
    terms: simpleTerms({
      appName: 'my クイズ',
      slug: 'my-quiz',
      contactApp: 'quizapp',
      about: [
        '本アプリは、利用者が作成したクイズに声で回答して遊ぶアプリです。回答の判定には端末の音声認識機能を利用します。',
      ],
      data: [
        '利用者が作成したクイズの内容は、利用者ご自身の責任で作成・管理してください。第三者の著作権、肖像権、プライバシーなどの権利を侵害する内容を登録しないでください。',
        '回答のために録音した音声は、クイズの回答判定にのみ利用し、端末やクラウドに保存しません。',
      ],
      disclaimers: [
        '音声認識の結果は、周囲の雑音、話し方、端末や OS の状態などによって正しく判定されない場合があります。',
        '端末の故障、アプリの削除、サービスの終了などにより、作成したクイズのデータが失われる場合があります。',
      ],
      establishedAt: '2026年11月27日',
    }),
  },
  geotask: {
    appName: 'GeoTask',
    contactApp: 'geotask',
    privacy: geotask.privacy,
    terms: geotask.terms,
  },
  weatheris: {
    appName: 'ウェザリス',
    privacy: simplePrivacy({
      dataHandling:
        '本アプリでは、全てのデータを安全なクラウドサービス(Firebase)に保存しております。他者からそのデータを閲覧および編集できないようなセキュリティ対策を行なっております。',
    }),
    terms: simpleTerms({
      appName: 'ウェザリス',
      slug: 'weatheris',
      about: ['本アプリは、外部の気象データサービス（OpenWeatherMap）から取得した天気予報を表示するアプリです。'],
      data: ['本アプリで利用者が登録した地点などのデータは、クラウドサービス（Firebase）に保存する場合があります。'],
      disclaimers: [
        '天気予報は外部サービスから取得した情報であり、運営者はその正確性、完全性、最新性を保証しません。',
        '外出や防災などの判断には、気象庁などの公式な情報もあわせてご確認ください。本アプリの情報をもとに行動した結果生じた損害について、運営者は責任を負いません。',
        '外部の気象データサービスの停止や仕様変更により、天気予報を表示できなくなる場合があります。',
      ],
      establishedAt: '2026年11月27日',
    }),
  },
  memoris: {
    appName: 'メモリス',
    contactApp: 'handwritten',
    privacy: memoris.privacy,
    terms: memoris.terms,
  },
};

export const getPolicy = (app: string | undefined, kind: PolicyKind) => {
  const policies = app ? APP_POLICIES[app] : undefined;
  const body = policies?.[kind];

  return policies && body ? { ...policies, body } : undefined;
};

export const getPolicyApps = (kind: PolicyKind) =>
  Object.entries(APP_POLICIES)
    .filter(([, policies]) => policies[kind])
    .map(([app]) => app);
