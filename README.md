# Music (iPad PWA / Android APK)

Apple Music / iOS 26 風「Liquid Glass」デザインのミュージックアプリ。  
iPad・PC・スマホ向けのビルド不要な Web アプリ（PWA）として動作するほか、Capacitor + Kotlin + AndroidX Media3 による Android ネイティブアプリ（APK）にも対応しています。

---

## GitHub Pagesで公開（Web / PWA版）
1. `www/` フォルダの中身（`index.html`, `app.js`, `style.css`, `lib/`, `img/`, `icons/` 等）をリポジトリのルートに push（または GitHub Actions 等で `www/` を配信）
2. Settings → Pages → Branch: `main` / `/ (root)`
3. 公開URLを iPad の Safari で開き、共有 → 「ホーム画面に追加」

## Androidアプリ（APK）として使う・ビルドする
- **インストール**: GitHub の [Releases](../../releases) から最新の `.apk` をダウンロードしてインストール
- **自分でビルドする場合**:
  1. `npm install`
  2. `npx cap sync android`
  3. `cd android && ./gradlew assembleDebug`（`android/app/build/outputs/apk/debug/app-debug.apk` に出力）
  4. USBデバッグ接続中の端末へ `adb install -r android/app/build/outputs/apk/debug/app-debug.apk` でインストール

---

## 音源
- **iTunes Search API**: 30秒プレビュー（検索・アルバム・ステーション）
- **Audius API**: フル尺の再生（検索・トレンド・ステーション）
- **Internet Archive**: フル尺mp3（アルバム単位で開いて再生、キー不要）
- **Wikimedia Commons**: パブリックドメイン/CC音源のフル再生（キー不要。oggはiPadで再生できない場合あり）
- **Jamendo**: CC音源のフル再生（無料のclient_idを検索画面で設定）
- **YouTube**: 音声ストリーム優先抽出によるバックグラウンド再生（取得できない場合は埋め込みプレーヤーへ自動フォールバック）
- **端末内音楽スキャン（Android版）**: 端末の `MediaStore` を自動スキャンし、スマホ内の音楽ファイルとアルバムアートをライブラリへ自動登録
- **端末アップロード**: mp3/m4a/flac/wav/ogg（ID3のタイトル・アーティスト・ジャケットをIndexedDB／アプリ内キャッシュに保存）
- **URL追加**: 直接再生できる音声ファイルのURL

---

## 機能

### UI・デザイン（Liquid Glass）
- **Liquid Glass UI**: リアルタイムの光学屈折・ブラー表現を備えたガラス質感のプレイヤー画面・ナビゲーションバー
- **ドロプレットレンズ操作**: タブバーのドラッグ・長押しスライドに追従して変形するレンズアニメーション
- **ダイナミックテーマ**: ライト / ダークモード切替、端末設定連動、Now Playing 画面でのジャケット背景ブラー演出
- **Edge-to-Edge 表示（Android版）**: ステータスバー・ナビゲーションバーを完全透過し、ノッチやジェスチャーバーの余白（`--sat` / `--sab`）を自動調整

### 再生・オーディオ機能
- **同期歌詞（LRCLIB）**: 再生位置に連動して自動スクロール・ハイライトされるタイムスタンプ付き歌詞表示
- **クロスフェード再生**: 曲の切り替わりを滑らかにフェードして繋ぐ再生モード
- **再生速度・スリープタイマー**: 再生スピードの調整、指定時間後に自動停止するスリープタイマー
- **再生待ち（キュー）の編集**: 次に再生する曲の追加・並び替え・削除、シャッフル / リピート切替
- **ネイティブバックグラウンド再生（Android版）**: AndroidX Media3（`ExoPlayer` + `MediaSessionService`）により、画面オフや他アプリ操作中も安定再生
- **ロック画面・通知コントローラー（Android版）**: 通知欄とロック画面にジャケット画像・曲名・シークバー・再生/一時停止/前へ/次へボタンを表示
- **オーディオフォーカス＆イヤホン連動（Android版）**: 電話着信や他アプリの音声割り込み時の自動一時停止・復帰、Bluetoothイヤホン切断時の自動一時停止

### ライブラリ管理・操作性
- **プレイリスト・お気に入り・履歴**: カスタムプレイリストの作成・編集、お気に入り登録、再生履歴の自動記録
- **オフライン保存**: オンライン音源のローカルキャッシュ保存および一括削除
- **ジェスチャー操作**: 曲リストのスワイプ・長押しによるクイック操作メニュー、Android ハードウェア戻るボタンの階層クローズ対応（メニュー → モーダル → 設定 → Now Playing の順に閉じる）
- **バックアップ＆復元**: ライブラリ・プレイリスト・設定データの JSON 書き出しおよびインポート

---

## ディレクトリ構成
- `www/`: Web / PWA アプリ本体（`index.html`, `app.js`, `style.css`, `lib/liquid-glass.js`, `lib/components.js`, `lib/native-bridge.js` 等）
- `android/`: Capacitor で生成された Android ネイティブプロジェクト（Kotlin / Media3 実装を含む）
- `assets/`: Android アプリアイコン生成用の元画像
