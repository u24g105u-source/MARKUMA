# MARKUMA 防災ナビ
手机网页原型。上传本目录所有文件到 GitHub 仓库根目录，Settings → Pages → Deploy from a branch → main / (root) → Save。访问生成的 HTTPS 地址。定位和 PWA 需要 HTTPS。地图及气象厅请求需要网络，外部服务可能拒绝请求；未验证全部图层地址。新闻目前为气象厅地震信息及官方新闻/警报链接，并非完整新闻聚合。物资提醒仅在打开页面时检查，无后台推送。关注地区仅保存偏好，未连接区域预警。角色组合为设计预览，不代表实际警戒等级。原始 SVG 保留，腹部图标通过 CSS 叠加。非正式防灾服务。

## V1.1
Map tab and hazard/level switches no longer use loading overlay. Map view persists. Nine fictional demo markers around Kawasaki can be hidden using the checkbox; they do not indicate real risks.

## V1.2 授業課題・デモ版
地図は背景のみ、災害マーカー・ニュース・警報・初期備蓄品は架空のサンプルです。実際の防災判断には使用しないでください。地図切替時のローディング画面は省略します。既存の備蓄データは保持されます。

## V1.3
ニュースは Google ニュース日本語 RSS の災害関連検索結果（見出し・媒体・日時・リンク）を使用します。地図マーカーは架空です。初期 JSON は空で、初回取得成功後に記事が表示されます。Settings → Pages → Source: GitHub Actions に変更し、Actions → Update disaster news → Run workflow を実行してください。Deploy MARKUMA が取得後に公開します。約30分ごとの更新を予定しますが、GitHub の遅延や RSS 障害があり得ます。画面の更新ボタンは公開済み JSON を再取得します。警報は公式サイトへのリンクです。既存の備蓄データは保持されます。

## V1.4
地図のマーカーを熊型ピンに変更。注意・警戒・危険の凡例を常時表示。各災害カテゴリに3色の架空マーカーを配置。

## V1.5
地図の凡例には元の3色のキャラクターSVGを使用。メインタブの切替（ハザードマップを含む）には座り姿のローディング画面を表示し、洪水・津波などのカテゴリ切替には表示しません。地図上の熊型ピンはV1.4のままです。


### V1.6
警戒凡例の3色キャラクターに選択中の災害アイコンを重ねて表示し、災害切替時に即時更新します。

### V1.7
- ローディング画面を背面のマークマ（assets/zuozhebeimian.svg）に変更。その他の画面は変更なし。

## V1.8
災害情報のイラストを sousuo.svg、防災の備えのイラストを feichangdai.svg に変更。下部ナビゲーションとローディングは変更なし。

## V1.9
災害情報と防災の備えのイラストを提供されたPNG画像に変更。その他の機能は変更なし。
