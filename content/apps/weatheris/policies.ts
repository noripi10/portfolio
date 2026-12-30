import { simplePrivacy } from '../../../src/constants/development/policies/simple-privacy';
import { simpleTerms } from '../../../src/constants/development/policies/simple-terms';

export const privacy = simplePrivacy({
  dataHandling:
    '本アプリでは、全てのデータを安全なクラウドサービス(Firebase)に保存しております。他者からそのデータを閲覧および編集できないようなセキュリティ対策を行なっております。',
});

export const terms = simpleTerms({
  appName: 'ウェザリス',
  slug: 'weatheris',
  contactApp: 'weatheris',
  about: ['本アプリは、外部の気象データサービス（OpenWeatherMap）から取得した天気予報を表示するアプリです。'],
  data: ['本アプリで利用者が登録した地点などのデータは、クラウドサービス（Firebase）に保存する場合があります。'],
  disclaimers: [
    '天気予報は外部サービスから取得した情報であり、運営者はその正確性、完全性、最新性を保証しません。',
    '外出や防災などの判断には、気象庁などの公式な情報もあわせてご確認ください。本アプリの情報をもとに行動した結果生じた損害について、運営者は責任を負いません。',
    '外部の気象データサービスの停止や仕様変更により、天気予報を表示できなくなる場合があります。',
  ],
  establishedAt: '2026年11月27日',
});
