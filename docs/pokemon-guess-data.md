# 推理ゲームのデータ

承認済み候補は `src/app/features/pokemon-guess/pokemon-candidate.json`。元ファイルの SHA-256 は `6C4FB5704410FF8B593522F7AEA240E41FAD013130061374398EC3C495C8BB9C`。実行時に外部 API は呼ばない。

## 出典と再生成

原典は [PokéAPI の固定コミット acf7a9d](https://github.com/PokeAPI/pokeapi/tree/acf7a9d3a061c6865648e8dc6ce970ae664962fc/data/v2/csv)。同コミットを checkout した PokéAPI の作業ツリーと Python 3 が必要。

```text
python scripts/check-pokemon-source.py <PokéAPI作業ツリーのパス>
```

このコマンドは固定コミットを確認し、フォーム選択と全フィールドを生成して既存 JSON と比較する。JSON が存在しない場合、末尾に `--write` を付けると再生成する。既存 JSON がある場合も内容一致を確認してから書き出す。生成物の改行は元ファイルと異なり得るため、内容比較と元ファイルのハッシュは別の確認である。

種の進化元を遡り、根を段階1とする。フォームの特殊進化を別の系統として数え直さず、その種の段階を採用する。通常種は種の世代、それ以外はフォームの導入バージョンの世代を使う。メガ進化と unknown タイプを除外し、同種・同順序タイプ・同じ6種族値のフォームは通常形を優先して統合する。フォーム固有のタイプがあれば種のタイプより優先する。結果は通常種1,025件と変更フォーム161件で、同じヒントを持つ別種も残す。

日本語名は PokéAPI の言語11を優先し、欠ける場合は1を使う。通常形にも区別用の姿名が必要なものや原典の名前が不足・重複するものは、承認候補由来の `scripts/pokemon-name-overrides.json` に記録する。相棒の2件、パルデアケンタロス3件、ガラルダルマモードの識別は[公式の相棒説明](https://www.pokemon.co.jp/ex/pika_vee/story/180713_08.html)、[公式図鑑 ケンタロス](https://zukan.pokemon.co.jp/detail/0128-1)、[公式図鑑 ヒヒダルマ](https://zukan.pokemon.co.jp/detail/0555-3)を参照した承認候補に従う。

PokéAPI のライセンス原文は [POKEAPI-LICENSE.md](../POKEAPI-LICENSE.md) に収録。これは PokéAPI の利用条件であり、ポケモンの名称・画像等について権利者の許諾を与えるものではない。公式画像は含まない。
