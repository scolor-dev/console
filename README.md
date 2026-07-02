# scolor-dev

Hono (Cloudflare Workers) + Vue (Workers Static Assets) のミニマル構成。

## 構成

- `apps/api` — Hono製API。D1 / R2 / KVをbinding。`GET /health`で各bindingの疎通を返す
- `apps/web` — Vue 3 + Vite製SPA。トップページで`/health`をfetchして表示

## ローカル開発

```bash
npm install
cp apps/api/.dev.vars.example apps/api/.dev.vars
cp apps/web/.env.local.example apps/web/.env.local

npm run dev
# api: http://localhost:8787 (wrangler dev)
# web: http://localhost:5173 (vite + @cloudflare/vite-plugin, workerd上で動作)
```

個別起動: `npm run dev:api` / `npm run dev:web`

## デプロイ

`main`へのpushで `.github/workflows/deploy.yml` が自動実行され、`apps/api` → `apps/web` の順にデプロイされます。

手動デプロイ:

```bash
npm run deploy:api
npm run deploy:web
```

## 必要なGitHub Secrets

| Secret | 用途 | 設定状況 |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | デプロイ先アカウント | 設定済み |
| `CLOUDFLARE_API_TOKEN` | デプロイ権限（Workers Scripts編集） | 要設定 |

## デプロイ済みURL

- API: https://scolor-dev-api.sorairo-root.workers.dev
- Web: https://scolor-dev-web.sorairo-root.workers.dev
