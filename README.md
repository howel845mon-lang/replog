# REP LOG（筋トレ記録アプリ）

## ファイル
- index.html … アプリ本体
- sw.js … オフライン起動用（Service Worker）
- manifest.webmanifest … ホーム画面に追加したときの名前・アイコン設定
- icon-192.png / icon-512.png / apple-touch-icon.png … アイコン

## 公開（GitHub Pages）
1. GitHubで新しいリポジトリを作成（Public）
2. 「Add file」→「Upload files」で上の6ファイルをすべてアップロード
3. Settings → Pages → Branch を「main」「/(root)」にして Save
4. 数分後に表示される URL（https://ユーザー名.github.io/リポジトリ名/）をiPhoneのSafariで開く
5. 共有ボタン →「ホーム画面に追加」

## 更新するとき
index.html などを差し替えたら、sw.js の1行目 `CACHE = 'replog-v1.1.0'` の番号も上げてからアップロードする。
番号を上げないと、スマホ側に古い版が残り続ける。
