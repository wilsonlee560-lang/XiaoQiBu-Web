# 小器簿（免 Mac！iPhone 直接用 PWA 版）

冇 Mac 都可以即刻喺你部 iPhone 用到「小器簿」！呢個版本係專為 iPhone Safari 設計的 **PWA（Progressive Web App）**，加到主畫面之後就會似普通 App 一樣全螢幕運行，仲有獨立圖示同本地儲存。

## 點樣擺落 iPhone 用？（兩種零 Mac 方法）

### 方法一：免費放上網（最推薦，支援離線使用）
因為 iPhone 嘅離線快取（Service Worker）需要 HTTPS，最快方法係將整個 `XiaoQiBu-Web` 資料夾免費放上靜態網站（唔使寫任何設定）：
1. 用電腦打開 **Cloudflare Pages** / **Netlify Drop**（`app.netlify.com/drop`）/ **GitHub Pages** / **Vercel**。
2. 直接將 `XiaoQiBu-Web` 呢個資料夾拖入去發佈，會即時得到一條 `(https://wilsonlee560-lang.github.io/XiaoQiBu-Web/)` 網址。
3. 用你部 **iPhone Safari** 打開條網址。
4. 撳 Safari 底部中間的 **「分享」圖示** ➔ 揀 **「加至主畫面」** ➔ 撳 **「新增」**。
5. 以後直接喺 iPhone 主畫面撳「小器簿」圖示就可以全螢幕 + 離線用！

### 方法二：Windows 同一個 Wi-Fi 即開即用
1. 確保 Windows 電腦同 iPhone 連住同一個 Wi-Fi。
2. 在此資料夾執行：
   ```powershell
   node start-server.mjs
   ```
3. 終端機會顯示一條 `http://192.168.x.x:8787` 網址。
4. 用 iPhone Safari 打開該網址，再撳 **「分享」➔「加至主畫面」** 即可（注意：純 HTTP 下重新載入需連返電腦；用「設定」入面的 **匯出 JSON 備份** 可以隨時保存資料）。

## 本地測試指令
```powershell
node --test tests/core.test.mjs
```
