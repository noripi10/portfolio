# me

To install dependencies:

```bash
bun install
```

## アプリ紹介ページ

`bun run web --localhost` で開発サーバーを起動します。アプリ一覧は `/development`、個別の紹介は `/development/<slug>` です。

| project.json の status | 開発時 | 本番 | ストアリンク |
| --- | --- | --- | --- |
| `draft` | 下書き | 除外 | 非表示 |
| `published` | 表示 | 表示 | 設定したリンクを表示 |
| `archived` | アーカイブ | アーカイブ | 非表示 |

アプリごとに `project.json`（名前・公開状態・ストア・問い合わせ先）、`showcase.json`（紹介文・画面）、`images/`、必要に応じて `policies.ts`（規約）をまとめます。画像はこの `images/` に入れます。`public/` は全ビルドに含まれる共通ファイル用です。

下書きは `content/local/<slug>/` に保存します。このフォルダは Git と Vercel のアップロード対象外です。別のマシンで作業する場合は下書きを別途コピーしてください。

公開状態の変更には次のコマンドを使います。`example-app` を対象の slug に置き換えてください。

```bash
bun run app:status example-app published
bun run app:status example-app archived
bun run app:status example-app draft
```

各コマンドは `status` を更新し、公開・アーカイブなら `content/apps/`、下書きなら `content/local/` にフォルダを移します。コミットやデプロイは行いません。一度公開したアプリを下書きに戻しても、過去の Git 履歴には内容が残ります。

原稿や状態の変更後は開発サーバーを再起動するか再ビルドしてください。Metro の起動時に対象の原稿と参照画像だけを `.generated/` に用意します。紹介、規約、一覧、問い合わせで同じ公開状態を使います。公開 API は下書き宛ての送信を受け付けません。

## CI と公開用ビルドの確認

GitHub Actions の `CI` は、`main` への push、プルリクエスト、手動実行で動きます。GitHub Pages へのデプロイは行いません。CI ではテスト用の下書きを用意して、紹介ページ・画像・本文が公開されないことも確認します。

ローカルで確認するときは、初回に `bunx playwright install --only-shell chromium` を実行してください。

```bash
bun run lint
bun run typecheck
bun run test:catalog
bun run build:web
bun run test:contact
bun run e2e
```

`test:contact` はビルドで生成した問い合わせ先一覧を使います。Turnstile とメール送信はテスト用の応答に置き換えるため、実際の API キーは不要です。

`bun run preview:web` で公開用の `dist/` を確認できます。通常の配備に使う `bun run publish:web` は、ビルド前にブログの RSS も更新します。

This project was created using `bun init` in bun v1.0.1. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.

## Patchs

- Metro error: requestAnimationFrame is not defined

  https://github.com/expo/router/issues/718

  -> 3.3.0 update 3.5.4
