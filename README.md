![Yukari 3のバナー](Images/yukari-v3-banner.png)

# Yukari 3T

Yukariはブラウザだけで使えます。まず、配布フォルダーの [Yukari.html](Yukari.html) をウェブブラウザで直接開いてください。

- [日本語マニュアル](Manuals/日本語.md)
- [English manual](Manuals/English.md)
- [Panduan Bahasa Indonesia](<Manuals/Bahasa Indonesia.md>)

**データ準備 → 確認用サンプルを使う → 班分けに進む → 最適化を開始**で試せます。自分のデータを読み込む手順と、班編成の目的の選び方はマニュアルを参照してください。

| 場所 | 内容 |
| --- | --- |
| [Manuals](Manuals/) | 起動、CSVの読み書き、班編成の目的と探索設定 |
| [Sample Data](<Sample Data/>) | 10・15・30・120人の模擬アンケート・成績、相性行列 |
| [Developer](Developer/) | 開発者向けの資料とソース |

アプリは入力ファイルや班分け結果をブラウザ内で処理し、外部に送信しません。

**動作確認の注記**　GitHub Actionsの仮想環境で、macOS・Windows・Linux上のChromium・Firefox・WebKitを使い、通信を無効にした状態でHTMLの起動、班分け、CSVの読み込み・書き出しを確認しました。WindowsではGoogle ChromeとMicrosoft Edgeでも確認しました。

