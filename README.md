# Neko7sora / personal-website
[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2FNeko7sora%2Fpersonal-website.svg?type=shield)](https://app.fossa.com/projects/git%2Bgithub.com%2FNeko7sora%2Fpersonal-website?ref=badge_shield)


[公開サイト](https://personal-github.n7s.dev/) は Astro で静的に生成します。Node.js 26 と npm を使います。

```sh
npm ci
npm run dev
```

- `npm run refresh` で GitHub の公開プロフィールと、フォーク・アーカイブを除いた公開リポジトリを最終 push 順に最大100件取得し、`src/data/github.json` を更新します。環境変数 `GITHUB_TOKEN` を設定すると、GitHub GraphQL API から各リポジトリの主要言語の色も取得します。取得できた色だけを言語別に `src/data/colors.json` に追加・更新します。トークン未設定時や取得失敗時、色が空の場合は保存済みの色を使い、未登録の言語は灰色で表示します。
- `npm run build` はGitHub のデータを取得してから `dist/` を生成します。Astro のビルド完了時に静的ファイルと `worker.js` を `.cloudflare/output/` にまとめ、`cf deploy --prebuilt --dry-run` で検証します。公開は行いません。`npm run preview` で確認できます。
- ページと SNS リンクは `src/pages/index.astro`、スタイルは `src/styles/portfolio.css`、検索と表示切り替えは `src/scripts/projects.ts` にあります。ヘッダーの背景は `src/assets/fuji.avif` です。favicon にはプロフィールと同じ GitHub アバターを使います。

## プロジェクトを探す

リポジトリ名、説明、主要言語を検索できます。スペースで区切ると、すべての語を含むプロジェクトに絞り込みます。英字の大文字・小文字や全角・半角の違いは区別しません。主要言語が未設定のリポジトリは「No language」で選べます。

初期表示は最終 push 順です。スター数順、フォーク数順、名前順に並べ替えたり、グリッドとリストを切り替えたりできます。「Clear filters」は検索語と主要言語だけを解除します。

検索条件、並び順、表示形式は URL に反映されます。[Rust のプロジェクトをスター数順にリスト表示](https://personal-github.n7s.dev/?language=Rust&sort=stars&view=list)のように、絞り込んだ一覧を共有できます。JavaScript が無効な場合は全件を最終 push 順で表示します。

## Cloudflare Workers への公開

Astro が生成した `dist/` を Workers Static Assets で配信します。Worker 名は `cloudflare.config.ts` の `personal-website` です。

### Workers Builds

1. Cloudflare の Workers & Pages で `personal-website` の Settings → Builds を開き、GitHub の `Neko7sora/personal-website` を接続します。新規作成時は同じ名前でリポジトリをインポートします。
2. ルートをリポジトリ直下、Production branch を `v2` に設定し、他ブランチの自動ビルドを無効にします。ビルド環境に `NODE_VERSION=26` を設定します。言語色を自動更新するには、読み取り専用の `GITHUB_TOKEN` をビルド用のシークレットに追加します。
3. Build command を `npm run build:cloudflare`、Deploy command を `npx cf deploy --prebuilt` にします。依存関係のインストールは Workers Builds に任せます。データ取得、Astro ビルド、デプロイの事前検証がすべて成功すると公開されます。
4. `v2` への push または Builds 画面からの手動ビルドで更新できます。

ビルドごとに GitHub から最新のデータを取得します。定期更新は行わず、プロフィールやリポジトリ一覧の取得に失敗した場合はビルドを停止します。

公開後、Worker の「設定」→「トリガーイベント」から Cron トリガーを追加できます。`worker.js` の `scheduled` は Cron 式と予定時刻をログに記録します。サイトの再ビルドは実行しません。

### ドメインとローカルでの確認

初回公開後、Worker の workers.dev URL で表示を確認します。Cloudflare の DNS で既存の GitHub Pages 向け CNAME があれば切り替え時に削除し、Worker の Settings → Domains & Routes → Add → Custom Domain に `personal-github.n7s.dev` を追加します。HTTPS で表示を確認してから GitHub Pages の公開を停止します。

ローカルでは `npm run check:deploy` で公開せずに検証できます。手動で公開する場合は `npx cf auth login` でログインして対象アカウントを確認し、`npm run deploy` を実行します。どちらもビルド時に GitHub からデータを取得します。

## License

このサイトの独自実装は [MIT License](LICENSE.txt)（© 2026 Neko7sora）で公開しています。


[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2FNeko7sora%2Fpersonal-website.svg?type=large)](https://app.fossa.com/projects/git%2Bgithub.com%2FNeko7sora%2Fpersonal-website?ref=badge_large)

## References

[github/personal-website](https://github.com/github/personal-website) を参考に、Astro で実装しました。[colors.json](src/data/colors.json) の初期データは同リポジトリから言語名と色を抽出したものです。初期データの著作権表示とライセンス全文は [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) に記載しています。