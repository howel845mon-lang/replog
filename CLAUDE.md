# REP LOG — Claude Code 引き継ぎメモ

筋トレ記録アプリ。オーナーは KAITO さん。**返答・コメント・コミットメッセージの説明はすべて日本語で書くこと。**

## 2つの版がある

| 版 | 場所 | 状態 | 保存先 |
|---|---|---|---|
| PWA版（公開中） | リポジトリ直下 `index.html` ほか | v1.1.0 | 端末の localStorage（キー `replog-data-v1`） |
| Artifact版（開発中・最新仕様） | `artifact/index.html` | v1.5.0 | Claude Artifact の db（`claude.use('db')`）＋ localStorage キャッシュ |

- PWA版は GitHub Pages（main ブランチ直下）で公開されている：https://howel845mon-lang.github.io/replog/
  - **main 直下のファイルを変えると、利用者のアプリがそのまま変わる。** 変更は PR で出し、オーナーの確認後にマージする。
- Artifact版は claude.ai 上の Artifact（slug `e66ec06c-8d59-450a-86bc-cacc7441f1b4`）。この版でオーナーが仕様を固めてきた。`artifact/index.html` はその公開中ソースの写し。
  - Artifact への再公開は claude.ai 側の Artifact ツールでしかできない。Claude Code からは更新できないので、Artifact版を直す場合はファイルを直してオーナーに伝える。

## 次にやること（オーナーの希望）

**Artifact版で固めた変更を、まとめて PWA版に移す。** 変更点は `CHANGELOG.md` の「PWA未反映」の項目。

1. `artifact/index.html` をもとに、直下 `index.html` を作り直す
   - Artifact専用部分を外す：`claude.use('db' / 'user' / 'downloads')`、同期レイヤー（`RS`, `queueWrite`, `applyServer`, `initRemote` など）、`claude:search` メタ、`ui` 前提の作り
   - PWA部分を戻す：manifest / apple-touch-icon / apple-mobile-web-app 系メタ、Service Worker 登録、localStorage 単純保存（キー `replog-data-v1`）
   - 画面内ダイアログ（`dialog` / `ask` / `askText` / `notice`）は PWA でもそのまま使ってよい
   - バックアップ書き出しは PWA では `navigator.share`（ファイル共有）→ `<a download>` の順で行う（PWA v1.1.0 の実装を参照）
2. **既存利用者のデータ移行**：PWA v1.1.0 の既定種目 ID はランダム（`uid()`）、Artifact版は固定 ID（`d-部位-番号`）。既存の `replog-data-v1` を読み込んだときは、保存済みの `exercises` をそのまま使い、既定データで上書きしないこと。有酸素の除去（`dropCardio`）は記録のない種目・部位だけを外す。
3. `sw.js` の `CACHE` を `replog-v1.5.0` に上げる（上げないと利用者の端末に古い版が残る）
4. `README.md` のバージョン表記を更新
5. 下記の確認をしてから PR を出す

## アプリの仕様（v1.5.0 時点）

- 画面：下タブ「記録・履歴・グラフ・ツール・設定」、上部に常時表示の休憩タイマー（1か所のみ）
- 記録：日付ごと。部位→種目を選ぶと、**前回の同じ種目の重量・回数・セット数が最初から入る**（`fresh` フラグ）。何も変えずに閉じると「前回と同じ内容で記録しますか？」を確認し、取り消せる
- 単位 kg / lbs は記録画面で切り替え（内部は常に kg で保存）
- 補助ボタンなし、有酸素なし（種目は常に重量×回数）
- 休憩タイマー：開始・停止のみ（±15秒なし）。**種目ごとに休憩時間を保存**（`exercise.rest`、未設定は `settings.rest`）。記録中の種目があるときにタイマーの時間を変えるとその種目に保存
- 設定：部位・種目の追加・名前変更・削除。**種目は長押し（約0.4秒）→ドラッグ＆ドロップで部位内を並べ替え**（`exercises` 配列の順＝表示順）
- グラフ：推定1RM（Epley）・最大重量・ボリューム、体重・体脂肪率
- ツール：RM計算、体重・体脂肪率の記録
- バックアップ：JSON 書き出し・読み込み（`{version:1, settings, parts, exercises, logs, body}`）。Artifact版とPWA版で同じ形式

### データ形式
```
settings: { unit: 'kg'|'lbs', rest: 秒 }
parts:     [{ id, name, order }]
exercises: [{ id, partId, name, type: 'weight', rest?: 秒 }]   // 配列順が表示順
logs:      [{ id, date: 'YYYY-MM-DD', exId, sets: [{ w: kg|null, r: 回|null }], memo, fresh? }]
body:      [{ date, weight, fat }]
```

## 確認のしかた

- 依存なし（素の HTML / CSS / JS 1ファイル）。ローカル確認は `python3 -m http.server` で開く
- Playwright（Chromium、スマホ画面 390×844、`has_touch`）で操作テストをしてきた
  - Artifact版は `tests/mock-claude-db.js` を `add_init_script` で読み込むと、`claude.use('db')` を localStorage で疑似再現できる
  - 長押しドラッグは CDP の `Input.dispatchTouchEvent` で確認（長押し後のドラッグで並ぶこと／素早いスワイプでは並ばないこと）
- オフライン起動：一度開いたあと `context.set_offline(True)` で再読み込みして起動することを確認

## オーナーの好み・注意

- 日本語で返答する。専門用語は避け、手順は具体的に
- iPhone の Safari でホーム画面に追加して使う前提。タップ領域は大きめ、入力欄は 16px 以上
- 機密情報・個人情報をアプリやリポジトリに入れない（リポジトリは公開）
