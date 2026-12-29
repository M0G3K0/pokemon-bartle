# ポケモン推理ゲーム 第1段階の作業メモ

- 対象: `M0G3K0/pokemon-bartle`、基点 `4573fb6`、ブランチ `feat/pokemon-guess-game`。
- 承認候補 JSON をコピーし SHA-256 `6C4FB5704410FF8B593522F7AEA240E41FAD013130061374398EC3C495C8BB9C` を確認。
- 最初の clone はサンドボックス内で `Could not resolve host: github.com`。ネットワーク許可後に成功。
- `npm ci` 成功。既存の依存関係に対して npm audit は 102 件（low 5、moderate 29、high 60、critical 8）を報告。依存関係は変更していない。
- `npm run build` はサンドボックス内で Google Fonts の名前解決に失敗。ネットワーク許可後に成功。
- `npm run test -- --watch=false --browsers=ChromeHeadless` はサンドボックス内で Chrome が起動しなかった。許可環境では最終版で 28 件成功。
- `npm run lint` は既存コードのマジックナンバー等でも失敗。新規ファイルは個別 ESLint で確認。
- PokéAPI 固定コミット `acf7a9d3a061c6865648e8dc6ce970ae664962fc` は `C:/Users/hikari/Documents/project_MGK/pokemon-bartle-source` に sparse checkout 済み。
- 固定 CSV から生成した選択結果と全フィールドは候補 1,186 件と一致し、別ファイルへの書き出しも成功。日本語の表記例外39件を分離。再生成方法とライセンスは `docs/pokemon-guess-data.md` を参照。
- サンドボックス内の開発サーバーはブラウザから接続できず、許可環境でポート4201に起動し直した。既存画面で「ほのお」を選んで決定し、履歴に結果が表示された。
- 最初のコミットは Git のフック起動時に `NtCreateDirectoryObject` の権限エラー。許可環境でフックを有効にしたまま再実行し、ガード検証・テストファイル確認・変更ファイルの lint を通過。
- 最初の push はサンドボックス内で `Could not resolve host: github.com`。許可環境で再試行。
- 新ゲームは画面未接続のため実画面での操作や時間表示は未確認。画面実装は次段階。

## 第2段階

- ホームと2つの独立ルート、新ゲームの検索・候補選択・相性・履歴・結果を追加。難易度変更は新問題を開始する。
- 独立したヘッドレス Chrome と Playwright で 1280/390/320 幅を検証。通常形とアローラの候補、ひらがな検索、未選択、重複、正解、6回失敗、6・10回目の正解、次問、戻る、新旧ゲームのキーボード操作を確認。検証用の乱数は固定した。各幅の横はみ出しなし。
- スクリーンショット: `C:/Users/hikari/Documents/Pokemon-Bartle-Kai-prep/screenshots-stage2-20261229`。専用の検証スクリプトは `C:/Users/hikari/Documents/project_MGK/pokemon-bartle-ui-check.cjs`、ツールは隣の `pokemon-bartle-test-tools` にある。
- 初回の全テストでは旧画面の戻るリンクに必要なルーターがテストに注入されず1件失敗。戻るリンクを通常のリンクに変更し、旧画面コンポーネントとそのテストへの変更をなくした。
- キーボード操作テストで未選択からの候補選択が安定しなかったため、選択を促す無効な先頭項目を追加。旧画面320pxでは最初のヘッダー内リンクがはみ出したためヘッダー外に移動し、再検証で解消。
- スタイル編集中に一時的にファイルがない状態を検知し、開発サーバーにエラー表示が残った。ファイル作成後にサーバーを再起動して解消。自動操作側でも描画直後の即時判定と同名 History 要素で失敗したため、描画待ちと要素の特定を修正した。
- 全体 lint の既存エラー、npm audit と Sass の警告は第1段階の記録どおり。新規ファイルの ESLint と stylelint を個別実行。画像素材の追加はなし。
- ルート変更時の `lint:ux` が既存の style-guide の eager loading を検出。ガードに合わせて同ルートも遅延読み込みに変更し、検査は成功。`lint:value` は既存ボタンの計測属性を警告するが終了コードは0。新規ボタン・重要リンクには属性を付与した。
- 画面操作はヘッドレス Chrome による確認。実機端末、音声読み上げ、他ブラウザは未確認。
