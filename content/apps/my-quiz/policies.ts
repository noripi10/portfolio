import { simplePrivacy } from '../../../src/constants/development/policies/simple-privacy';
import { simpleTerms } from '../../../src/constants/development/policies/simple-terms';

export const privacy = simplePrivacy({
  dataHandling:
    '本アプリでは、スマホの音声録音機能を利用していますが、目的はクイズへの回答するためであり、音声データはクイズ問題終了後ローカル及びクラウド上に保存はしておりません。',
});

export const terms = simpleTerms({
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
});
