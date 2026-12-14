# akitoh.github.io

廣岡明登の個人サイト。自治体・中小企業向けのDX支援、実績、プロフィールを掲載しています。

## 構成
- `index.html` — 公開ページ本体
- `assets/dx/` — 画像・スタイル・3Dオフィスで見る事務・広報のDX・AX事例
- `assets/three.min.js` — Three.js
- `concept-src/` — ヒーローの光の動きを計算するC++とWebAssemblyのビルドスクリプト
- `.nojekyll` — Jekyll 処理を無効化

## デプロイ
`main` ブランチ `/(root)` を GitHub Pages で配信。C++を変更したときは、Node.jsとZigを用意し、`node concept-src/build.mjs` で `assets/dx/flow.js` を再生成します。
