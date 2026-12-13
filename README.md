# 曙光家園（獨立 App）

Expo + WebView，遊戲內容全部打包在本機，離線可玩。

- package: `com.laotuo.dawnhome`
- 打包：`eas build -p android --profile preview`（首次需 `eas init` 建立專案）
- 重新同步遊戲內容：執行 `node scripts/sync-game.js`（若有）或請老拓更新 gameHtml.js
- iOS 免費網頁版（Safari 加到主畫面）：https://dawn-home.onrender.com
- 連線伺服器：gameHtml.js 內 DAWN_HOME_CONFIG.serverUrl=https://dawn-home.onrender.com
