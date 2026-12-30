![Yukari 3](Images/yukari-v3-banner.png)

*バナーの企画・修正指示・最終選定は Tohru Murakami が担当しました。[画像の制作記録](Images/README.md)*

# Yukari 3

[日本語](README.md) · [English](Manuals/README_EN.md) · [Bahasa Indonesia](Manuals/README_ID.md)

**バージョン：3.1.0+261230.0** — [更新履歴](CHANGELOG.md)。割付IDによる名簿取り違え防止は、Yukari 3 と Yukari Data Tools の対応版を組み合わせて使用してください。

Yukariは、実習やグループ学習の班分けを支援するアプリです。学生同士の希望、実習への意欲、確保できる時間をアンケートで収集すれば、そこから2人ずつの「相性」を1〜10点で算出します。教員が班の人数を決めると、同じ班になるペアの相性をもとに最適な班分けの候補を探します。

## まず10人で試す

1. GitHubでは **Code → Download ZIP** で一式を取得し、展開します。配布用ZIPをお持ちの場合はそのまま展開してください。
2. 展開したフォルダーの **Yukari.html** をブラウザで開きます。インストールは不要です。
3. **データ準備 → 確認用サンプルを使う → 班分けに進む → 最適化を開始** の順に進みます。
4. **ペア相性の分布**を見てください。10人の全45ペアのうち、同じ班になったのは8ペアです。既定の設定では、相性が5点以下のペアは同じ班に入りません。

この例は違いが見えやすいように作った模擬データです。実際の授業でどの程度改善するかは、回答と班の構成によって変わります。

## 自分の授業で使う

アンケートを用意する場合は「データ準備」から、相性行列をお持ちの場合は「班分け」から始めます。10人を3班にする例や、成績上位者の集中を抑える方法はマニュアルをご覧ください。

アンケートを実施する場合は、別アプリの[Yukari Data Tools（YDT）](https://github.com/tohru-murakami/Yukari_Data_Tools)と組み合わせて使うことをお勧めします。YDTで名簿のコード化、アンケートの準備、回答CSVの変換を行い、Yukari 3で班編成を計算します。結果をYDTに戻すと、配布用の班名簿を作成できます。[YDT操作ガイド](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Quick_Start_JA.md) · [Googleフォーム作成ガイド](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Google_Forms_Guide_JA.md)

**マニュアル**　[日本語](Manuals/Users_Manual_JA.md) · [English](Manuals/Users_Manual_EN.md) · [Bahasa Indonesia](<Manuals/Users_Manual_ID.md>)

[アンケート設計ガイド](Manuals/Questionnaire_Guide_JA.md)　教員向けの手引きと学生向けの文例

- [サンプルデータ](<Sample Data/>)　10・15・30・120人のアンケート、成績、相性行列
- [開発者向け資料とソースコード](Developer/)

## 動作環境とデータの管理

Windows 10／11では更新済みのEdgeまたはChrome、MacではSafari 15.4以降が目安です。コードが使うブラウザ機能の対応状況から見た下限の目安は、Chrome／Edge 98、Firefox 94、Safari 15.4です。これらの下限バージョンでの動作は未検証です。公開前の自動ブラウザ試験はWindows 11、macOS 15、Ubuntu 24.04で実施しました。[試験結果](https://github.com/tohru-murakami/Yukari_Code_3/actions/runs/49693304487)

パソコンのブラウザでローカルのHTMLファイルを開いて使います。起動後もインターネット接続は不要です。アプリは入力と結果を端末内で処理し、外部に送信しません。回答、相性行列、結果CSVには個人に関わる情報が含まれます。YDTを使う場合は、班編成担当者に氏名・学籍番号・メールアドレスを含まない計算用CSVだけを渡し、元名簿、コード対応表、回答は必要な担当者だけで管理します。学生には採用した班名簿だけを配布してください。

## 背景・引用・ライセンス

Yukari methodは、解剖実習の班編成を対象に研究された方法です。方法を引用する際は次の原著を、使用したソフトウェアを記録する際はYukari 3の版またはコミットと設定を明記してください。YDTも使用した場合は、その版またはコミットと設定も記録してください。

ソフトウェアのアーカイブ（バージョン 3.1.0+261230.0）：[DOI: 10.5281/zenodo.25783017](https://doi.org/10.5281/zenodo.25783017)。

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

Yukari 3はMITライセンスで配布しています。ライセンス全文は、配布ZIPを展開したフォルダー内の `LICENSE`、またはGitHubリポジトリ内の `Developer/LICENSE` をご覧ください。
