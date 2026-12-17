# Neko7sora / personal-website

[公開サイト](https://personal-github.n7s.dev/) は Astro で静的に生成します。Node.js 26 と npm を使います。

```sh
npm ci
npm run dev
```

- `npm run refresh` で GitHub の公開プロフィールと、フォーク・アーカイブを除いた公開リポジトリを最終 push 順に最大100件取得し、`src/data/github.json` を更新します。必要に応じて環境変数 `GITHUB_TOKEN` を設定できます。
- `npm run build` は保存済みデータから `dist/` を生成します。`npm run preview` で確認できます。
- `src/pages/index.astro` にページとSNSリンク、`public/` に独自ドメイン設定と favicon があります。

GitHub Pages の公開元は GitHub Actions です。master への push、毎時、手動実行時にデータを再取得します。master のビルド成功時のみ公開し、取得失敗時は以前の公開内容を維持します。
