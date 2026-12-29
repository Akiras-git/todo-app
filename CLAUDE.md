# TODOアプリ

React + TypeScript + Tailwind CSS + Vite で作った TODO アプリ。GitHub Pages で公開している。
データはブラウザの localStorage に保存する(サーバーはない)。

## コマンド

- `npm install` : 依存パッケージを入れる
- `npm run dev` : 開発サーバーを起動する
- `npm test` : テストを実行する
- `npm run coverage` : テストとカバレッジを表示する
- `npm run build` : 型チェックとビルド

## 構成

- `src/components/` : 画面の部品
- `src/hooks/useTodos.ts` : タスクの状態と操作
- `src/lib/storage.ts` : localStorage への保存と読み込み
- テストは `src/App.test.tsx` のように、対象の隣に `*.test.ts(x)` で置く

## 作業の決まり

- 変更を加えるときは、必ずブランチを切る。`main` に直接コミットやプッシュをしない
- 機能を追加・変更するときは、テストを作成・更新する
- PR を作る前に `npm test` と `npm run build` が通ることを確認する
- PR の本文には、簡単な動作確認リストをチェックボックスで入れる
- 返答、コミットメッセージ、PR、コメント、コード内のコメントは日本語で書く(`Co-Authored-By` などの定型の行はそのままでよい)

## 注意

- 保存キー `todo-app.todos` と保存形式は、利用者の既存のタスクが消えないように互換性を保つ
- `main` にマージすると自動で公開される(`.github/workflows/deploy.yml`)
- 公開リポジトリなので、トークンや個人情報をコミットしない
