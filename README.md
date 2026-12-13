# 曙光家園（獨立 App）

Expo + WebView，遊戲內容全部打包在本機，離線可玩。

- package: `com.laotuo.dawnhome`
- 打包：`eas build -p android --profile preview`（首次需 `eas init` 建立專案）
- 重新同步遊戲內容：執行 `node scripts/sync-game.js`（從 ../dawn-home 重新產生 gameHtml.js）
- iOS 免費網頁版（Safari 加到主畫面）：https://dawn-home.onrender.com
- 連線伺服器：gameHtml.js 內 DAWN_HOME_CONFIG.serverUrl=https://dawn-home.onrender.com
- 帳號登入＋雲端存檔：開始畫面註冊/登入，進度（房子/背包/數值/位置）自動存到獨立伺服器帳號；更新 App、下線、換裝置都不會消失，離線先存本機、連上自動上傳。不登入也能玩（訪客，本機存檔）
