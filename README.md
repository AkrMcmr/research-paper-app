# 論文執筆フレームワーク

AIを活用した体系的な研究プロセスを支援するWebアプリケーション

## 概要

このアプリケーションは、論文執筆のフレームワークを使用して、研究活動を加速させます。Claude AIを活用し、以下の4つのステップで論文を作成します：

1. **背景・目的の作成** - 研究の背景と目的を整理
2. **論文全体像の生成** - 論文構造の作成
3. **アブストラクトの作成** - 要約の作成
4. **最終論文の完成** - 完全版の作成

## 技術スタック

- **フロントエンド**: Next.js 14, React 18, Tailwind CSS
- **バックエンド**: Next.js API Routes
- **AI**: Anthropic Claude API (claude-sonnet-4)
- **デプロイ**: Vercel

## ローカル開発環境のセットアップ

### 前提条件

- Node.js 18以上
- npm または yarn
- Anthropic APIキー

### セットアップ手順

1. **リポジトリのクローン**

```bash
git clone <your-repository-url>
cd research-paper-app
```

2. **依存関係のインストール**

```bash
npm install
# または
yarn install
```

3. **環境変数の設定**

`.env.example`をコピーして`.env`を作成し、APIキーを設定：

```bash
cp .env.example .env
```

`.env`ファイルを編集：

```
ANTHROPIC_API_KEY=your_actual_api_key_here
```

**APIキーの取得方法：**
- [Anthropic Console](https://console.anthropic.com/)にアクセス
- アカウント作成またはログイン
- API Keysセクションから新しいキーを生成

4. **開発サーバーの起動**

```bash
npm run dev
# または
yarn dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開く

## Vercelへのデプロイ

### 方法1: Vercel CLIを使用

1. **Vercel CLIのインストール**

```bash
npm i -g vercel
```

2. **ログイン**

```bash
vercel login
```

3. **デプロイ**

```bash
vercel
```

初回デプロイ時に、プロジェクト設定を行います。

4. **環境変数の設定**

```bash
vercel env add ANTHROPIC_API_KEY
```

APIキーを入力し、環境（Production, Preview, Development）を選択

5. **本番環境へのデプロイ**

```bash
vercel --prod
```

### 方法2: Vercel Dashboard（推奨）

1. **GitHubリポジトリの作成**

プロジェクトをGitHubにプッシュ：

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

2. **Vercelにインポート**

- [Vercel](https://vercel.com/)にアクセス
- 「New Project」をクリック
- GitHubリポジトリを選択
- 「Import」をクリック

3. **環境変数の設定**

- 「Environment Variables」セクションで以下を追加：
  - Key: `ANTHROPIC_API_KEY`
  - Value: あなたのAPIキー
  - Environment: Production, Preview, Development すべてにチェック

4. **デプロイ**

「Deploy」ボタンをクリック

### デプロイ後の確認

デプロイが完了すると、VercelからURLが発行されます：
- 本番環境: `https://your-project-name.vercel.app`

## プロジェクト構造

```
research-paper-app/
├── pages/
│   ├── api/
│   │   └── claude.js          # Claude APIを呼び出すバックエンド
│   ├── _app.js                # アプリケーション全体のラッパー
│   └── index.js               # メインページ
├── styles/
│   └── globals.css            # グローバルスタイル
├── .env.example               # 環境変数のテンプレート
├── .gitignore                 # Git無視ファイル
├── next.config.js             # Next.js設定
├── package.json               # 依存関係
├── postcss.config.js          # PostCSS設定
├── tailwind.config.js         # Tailwind CSS設定
└── README.md                  # このファイル
```

## 使い方

1. **背景・目的の入力**
   - 研究したい内容を自由に記述
   - 「要約と改善点の確認」で内容をチェック
   - 「清書して完成」で完成版を生成

2. **論文全体像の生成**
   - 背景・目的をもとに、論文の全体構造を自動生成
   - 推定値を含む約1万文字の論文が作成されます

3. **アブストラクトの作成**
   - 論文全体から要約を抽出
   - 推定値の影響を排除した核心的な内容

4. **最終論文の完成**
   - 先行研究を調査
   - 参考文献を含む完全版の論文を生成
   - 数分〜10分程度かかる場合があります

## トラブルシューティング

### API呼び出しエラー

**エラー**: "API key not configured"
- 環境変数が正しく設定されているか確認
- `.env`ファイルが存在し、`ANTHROPIC_API_KEY`が設定されているか確認
- Vercelの場合、環境変数がダッシュボードで設定されているか確認

**エラー**: "Failed to generate response"
- APIキーが有効か確認
- Anthropicのクレジットが残っているか確認
- ネットワーク接続を確認

### ビルドエラー

**エラー**: Module not found
```bash
npm install
# または
yarn install
```

**エラー**: Tailwind CSSが適用されない
- `tailwind.config.js`の`content`パスが正しいか確認
- `postcss.config.js`が存在するか確認

## コスト

- **Anthropic API**: 使用量に応じて課金
  - Claude Sonnet 4: 入力$3/1M tokens, 出力$15/1M tokens
  - 概算: 1論文あたり$0.20〜$0.50程度
- **Vercel**: 個人用途であれば無料プランで十分

## ライセンス

MIT License

## サポート

問題が発生した場合は、GitHubのIssuesでお知らせください。

---

作成者: Enpay Research Team
