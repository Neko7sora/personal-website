# Neko7sora / personal-website

[公開サイト](https://personal-github.n7s.dev/) は Astro で静的に生成します。Node.js 26 と npm を使います。

```sh
npm ci
npm run dev
```

- `npm run refresh` で GitHub の公開プロフィールと、フォーク・アーカイブを除いた公開リポジトリを最終 push 順に最大100件取得し、`src/data/github.json` を更新します。必要に応じて環境変数 `GITHUB_TOKEN` を設定できます。
- `npm run build` は保存済みデータから `dist/` を生成します。Astro のビルド完了時に `cf deploy dist --dry-run` で `.cloudflare/output/` も生成します。公開は行いません。`npm run preview` で確認できます。
- `src/pages/index.astro` にページとSNSリンク、`public/` にfavicon があります。

## Cloudflare Workers への公開

Astro が生成した `dist/` を Workers Static Assets で配信します。Worker 名は `cloudflare.config.ts` の `personal-website` です。

### Workers Builds

1. Cloudflare の Workers & Pages で `personal-website` の Settings → Builds を開き、GitHub の `Neko7sora/personal-website` を接続します。新規作成時は同じ名前でリポジトリをインポートします。
2. ルートをリポジトリ直下、Production branch を `v2` に設定し、他ブランチの自動ビルドを無効にします。ビルド環境に `NODE_VERSION=26` を設定します。GitHub API の利用制限に応じて、読み取り専用の `GITHUB_TOKEN` をビルド用のシークレットに追加します。
3. Build command を `npm run build:cloudflare`、Deploy command を `npx cf deploy --prebuilt` にします。依存関係のインストールは Workers Builds に任せます。データ取得、Astro ビルド、デプロイの事前検証がすべて成功すると公開されます。
4. `v2` への push または Builds 画面からの手動ビルドで更新できます。

### 毎時の更新

1. 同じ Settings → Builds → Deploy Hooks で `v2` 用の [Deploy Hook](https://developers.cloudflare.com/changelog/post/2026-04-01-deploy-hooks/) を作成します。URL を知る人はビルドを開始できるため、公開しないでください。
2. Workers & Pages で別の Worker `personal-website-scheduler` を作成し、コードエディターに [scheduler.mjs](scripts/scheduler.mjs) の内容を貼り付けます。Settings → Variables and Secrets に種類 Secret で `DEPLOY_HOOK_URL` を追加し、先ほどの URL を設定してデプロイします。公開用の HTTP ルートは不要です。
3. この Worker の Settings → Trigger Events に Cron Trigger `0 * * * *` を追加します。毎時0分にサイトのビルドが始まることを `personal-website` のビルド履歴で確認します。

### ドメインとローカルでの確認

初回公開後、Worker の workers.dev URL で表示を確認します。Cloudflare の DNS で既存の GitHub Pages 向け CNAME があれば切り替え時に削除し、Worker の Settings → Domains & Routes → Add → Custom Domain に `personal-github.n7s.dev` を追加します。HTTPS で表示を確認してから GitHub Pages の公開を停止します。

ローカルでは `npm run check:deploy` で公開せずに検証できます。手動で公開する場合は `npx cf auth login` でログインして対象アカウントを確認し、`npm run deploy` を実行します。どちらも保存済みデータを使います。

## License

このサイトの独自実装は [MIT License](LICENSE.txt)（© 2026 Neko7sora）で公開しています。

## References

[github/personal-website](https://github.com/github/personal-website) を参考に、Astro で実装しました。言語ごとの色を定義する [colors.json](src/data/colors.json) と [favicon.ico](public/favicon.ico) は同リポジトリから転載しています。これらのファイルの著作権表示とライセンス全文は [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) に記載しています。
