# Neko7sora / personal-website

[公開サイト](https://personal-github.n7s.dev/) は Astro で静的に生成します。Node.js 26 と npm を使います。

```sh
npm ci
npm run dev
```

- `npm run refresh` で GitHub の公開プロフィールと、フォーク・アーカイブを除いた公開リポジトリを最終 push 順に最大100件取得し、`src/data/github.json` を更新します。必要に応じて環境変数 `GITHUB_TOKEN` を設定できます。
- `npm run build` は保存済みデータから `dist/` を生成します。`npm run preview` で確認できます。
- `src/pages/index.astro` にページとSNSリンク、`public/` にfavicon があります。

## Cloudflare Workers への公開

Astro が生成した `dist/` を Workers Static Assets で配信します。Worker 名は `cloudflare.config.ts` の `personal-website` です。

1. GitHub Actions のリポジトリ Secrets に `CLOUDFLARE_ACCOUNT_ID` と `CLOUDFLARE_API_TOKEN` を登録します。トークンには対象アカウントの Workers Scripts 編集権限を付与します。
2. `master` への push、毎時、手動実行時に GitHub Actions がデータ取得、ビルド、デプロイの事前検証を行います。すべて成功した場合に限り、`master` から公開します。
3. 初回公開後、Worker の workers.dev URL で表示を確認します。Cloudflare の DNS で既存の GitHub Pages 向け CNAME があれば切り替え時に削除し、Worker の Settings → Domains & Routes → Add → Custom Domain に `personal-github.n7s.dev` を追加します。HTTPS で表示を確認してから GitHub Pages の公開を停止します。

ローカルでは `npm run check:deploy` で公開せずに検証できます。手動で公開する場合は `npx cf auth login` でログインして対象アカウントを確認し、`npm run deploy` を実行します。どちらも保存済みデータを使います。

## License

このサイトの独自実装は [MIT License](LICENSE.txt)（© 2026 Neko7sora）で公開しています。

## References

[github/personal-website](https://github.com/github/personal-website) を参考に、Astro で実装しました。言語ごとの色を定義する [colors.json](src/data/colors.json) と [favicon.ico](public/favicon.ico) は同リポジトリから転載しています。これらのファイルの著作権表示とライセンス全文は [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) に記載しています。
