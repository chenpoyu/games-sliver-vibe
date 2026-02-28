# 🚀 快速開始

## 前置需求

- **Node.js** ≥ 18
- **npm** ≥ 9

## 安裝與啟動

### 1. 取得原始碼

```bash
git clone https://github.com/chenpoyu/games-sliver-vibe.git
cd games-sliver-vibe
```

### 2. 安裝依賴

```bash
npm install
```

### 3. 開發模式（支援 HMR 熱更新）

```bash
npm run dev
```

開發伺服器預設啟動於 `http://localhost:5173`

### 4. 生產構建

```bash
npm run build
```

構建產物輸出至 `dist/` 目錄。

### 5. 預覽構建結果

```bash
npm run preview
```

---

## 專案依賴

### 生產依賴

| 套件 | 版本 | 用途 |
|------|------|------|
| `react` | ^19.2.0 | UI 元件框架 |
| `react-dom` | ^19.2.0 | React DOM 渲染器 |
| `react-router-dom` | ^7.13.1 | 客戶端路由管理 |

### 開發依賴

| 套件 | 版本 | 用途 |
|------|------|------|
| `@vitejs/plugin-react` | ^4.2.1 | Vite React 插件 |
| `sass` | ^1.97.3 | SCSS 編譯器 |
| `terser` | ^5.46.0 | JavaScript 壓縮 |
| `vite` | ^7.3.1 | 開發建構工具 |

---

## 構建配置 (vite.config.js)

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'terser'
  }
})
```

| 設定 | 說明 |
|------|------|
| `base: '/'` | 部署根路徑 |
| `outDir: 'dist'` | 構建輸出目錄 |
| `sourcemap: false` | 生產環境不產生 sourcemap |
| `minify: 'terser'` | 使用 Terser 壓縮 JavaScript |

---

## 部署

本專案為純前端靜態應用，構建後可部署至任何靜態託管服務：

- **GitHub Pages**
- **Netlify**
- **Vercel**
- **Firebase Hosting**
- **Nginx / Apache 靜態伺服器**

構建後只需將 `dist/` 資料夾的內容上傳即可。
