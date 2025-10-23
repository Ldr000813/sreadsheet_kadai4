# 支出管理アプリ

日々の支出を記録・管理し、カテゴリ別に集計できるWebアプリケーションです。

## 機能

1. **支出記録**
   - 日付、カテゴリ、金額、メモを入力
   - ブラウザのlocalStorageに自動保存
   - Google Spreadsheetにバックアップ（任意）

2. **支出一覧表示**
   - 登録した支出を日付順に表示
   - 削除機能付き

3. **カテゴリ別集計**
   - 食費、交通費、娯楽費、その他のカテゴリ別に集計
   - 合計金額を表示
   - 円グラフで視覚化

## 技術スタック

- **フロントエンド**: HTML5, CSS3, JavaScript (ES6+)
- **データ永続化**: localStorage + Google Spreadsheet
- **バックエンド**: Google Apps Script (GAS)
- **グラフ**: Chart.js
- **ホスティング**: GitHub Pages（推奨）

## セットアップ手順

### 1. ファイルの準備

このリポジトリには以下のファイルが含まれています：

```
step4/
├── index.html        # メインのHTMLファイル
├── style.css         # スタイルシート
├── app.js            # アプリケーションロジック
├── gas.js            # Google Apps Scriptコード（参考用）
├── spec.md           # 仕様書
└── README.md         # このファイル
```

### 2. ローカルでの動作確認

最も簡単な方法は、index.htmlをブラウザで直接開くことです：

```bash
# ファイルエクスプローラーでindex.htmlをダブルクリック
# または
start index.html  # Windows
open index.html   # Mac
```

ただし、ローカルサーバーを使用することをお勧めします：

```bash
# Python 3を使用
python -m http.server 8000

# Node.jsのhttp-serverを使用
npx http-server

# VS Codeの Live Server拡張機能を使用
```

ブラウザで `http://localhost:8000` にアクセスします。

### 3. Google Spreadsheet連携（オプション）

Google Spreadsheetとの連携を有効にする場合：

#### 3.1 Google Spreadsheetの作成

1. [Google Spreadsheet](https://sheets.google.com)を開く
2. 新しいスプレッドシートを作成
3. スプレッドシートのIDをコピー
   - URLの `https://docs.google.com/spreadsheets/d/【ここがID】/edit` の部分

#### 3.2 Google Apps Scriptの設定

1. スプレッドシートで「拡張機能」→「Apps Script」を開く
2. `gas.js` の内容を全てコピー&ペースト
3. `SPREADSHEET_ID` を自分のスプレッドシートIDに変更

```javascript
const SPREADSHEET_ID = 'あなたのスプレッドシートID';
```

4. 保存（💾アイコンをクリック）

#### 3.3 Webアプリとしてデプロイ

1. 「デプロイ」→「新しいデプロイ」をクリック
2. 歯車アイコン（種類を選択）→「ウェブアプリ」を選択
3. 設定：
   - **説明**: 支出管理アプリAPI
   - **次のユーザーとして実行**: 自分
   - **アクセスできるユーザー**: 全員
4. 「デプロイ」をクリック
5. 権限を承認（警告が出た場合は「詳細」→「安全でないページに移動」）
6. **WebアプリのURL**をコピー

#### 3.4 app.jsの設定

1. `app.js` を開く
2. `GAS_WEB_APP_URL` に先ほどコピーしたURLを設定

```javascript
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
```

3. ファイルを保存

### 4. GitHub Pagesでの公開

#### 4.1 GitHubリポジトリの作成

```bash
# Gitリポジトリを初期化
git init

# ファイルを追加
git add .

# コミット
git commit -m "Initial commit: 支出管理アプリ"

# GitHubでリポジトリを作成後、リモートを追加
git remote add origin https://github.com/your-username/expense-app.git

# プッシュ
git push -u origin main
```

#### 4.2 GitHub Pagesの有効化

1. GitHubのリポジトリページを開く
2. 「Settings」→「Pages」を開く
3. Source を「Deploy from a branch」に設定
4. Branch を「main」→「/(root)」に設定
5. 「Save」をクリック

数分後、`https://your-username.github.io/expense-app/` でアプリが公開されます。

## 使い方

### 支出の記録

1. 日付を選択（デフォルトは今日の日付）
2. カテゴリを選択（食費、交通費、娯楽費、その他）
3. 金額を入力
4. メモを入力（任意）
5. 「登録」ボタンをクリック

### 支出の削除

1. 支出一覧から削除したい項目の「削除」ボタンをクリック
2. 確認ダイアログで「OK」をクリック

### カテゴリ別集計の確認

- カテゴリ別集計セクションで各カテゴリの合計金額を確認
- 円グラフで視覚的に割合を確認

## データの保存場所

### localStorage

- ブラウザのlocalStorageに保存されます
- ブラウザのキャッシュをクリアするとデータが削除されます
- 同じブラウザ・同じドメインでのみアクセス可能

### Google Spreadsheet（オプション）

- クラウド上に保存されるため、どのデバイスからでもアクセス可能
- データのバックアップとして機能

## トラブルシューティング

### データが保存されない

- ブラウザのlocalStorageが有効か確認
- プライベートブラウジングモードでは使用できません
- ブラウザのコンソールでエラーを確認

### Google Spreadsheet連携が動作しない

- `GAS_WEB_APP_URL` が正しく設定されているか確認
- Google Apps Scriptのデプロイ設定で「アクセスできるユーザー」が「全員」になっているか確認
- ブラウザのコンソールでネットワークエラーを確認

### グラフが表示されない

- Chart.jsが正しく読み込まれているか確認
- ブラウザのコンソールでエラーを確認
- データが登録されているか確認

## セキュリティ

- ユーザー入力のサニタイズを実装（XSS対策）
- バリデーションによる不正データの防止
- Google Apps ScriptのエンドポイントURLは公開されますが、個人情報は含まれません

## ライセンス

MIT License

## 今後の拡張案

- 予算設定機能
- 月別/週別の比較グラフ
- CSVエクスポート/インポート機能
- 収入記録機能
- ユーザー認証機能
- PWA対応（オフライン動作）
- 通知機能（予算超過時など）

## お問い合わせ

課題に関する質問や改善提案は、GitHubのIssuesでお願いします。
