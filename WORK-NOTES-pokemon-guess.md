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
