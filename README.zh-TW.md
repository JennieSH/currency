# 匯率 FX

[English](README.md) | 繁體中文

可以加到手機主畫面的匯率換算 PWA，部署在 GitHub Pages。

## 畫面截圖

| 首頁 | 深色模式 | 貨幣列表 | 設定 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="200" alt="首頁，有貨幣卡片和數字鍵盤"> | <img src="docs/screenshots/home-dark.png" width="200" alt="深色模式的首頁"> | <img src="docs/screenshots/list.png" width="200" alt="貨幣列表，列出已釘選和熱門貨幣"> | <img src="docs/screenshots/settings.png" width="200" alt="語言和外觀設定"> |

在電腦上，數字鍵盤會顯示在卡片旁邊：

<img src="docs/screenshots/desktop.png" width="800" alt="電腦版版面，左邊是卡片，右邊是數字鍵盤">

## 開發

需要 Node 26（版本寫在 `.nvmrc`，可執行 `nvm use` 切換）。

```bash
npm install
npm run dev        # http://localhost:5173/currency/
npm test           # 算式、換算和格式化的單元測試
npm run build
```

- 貨幣列表和國旗由 `scripts/gen-currencies.mjs` 產生（`src/data/currencies.json`、`public/flags/`）。
- 匯率由 `scripts/fetch-rates.mjs` 從 open.er-api.com 抓取，寫入 `public/rates.json`。

## 部署

1. 在 GitHub 建立名為 `currency` 的公開 repo，並推送到 `main`。
2. 到 repo 的 Settings → Pages，將 Source 設為 **GitHub Actions**。
3. 之後每次推送，`Deploy` workflow 都會自動建置並部署。
4. `Update rates` workflow 每天 00:30 UTC（台灣時間 08:30）執行：抓取最新匯率、commit `rates.json`，然後重新部署。也可以在 Actions 分頁手動執行。

匯率為市場中間價，資料來源：[ExchangeRate-API](https://www.exchangerate-api.com)。
