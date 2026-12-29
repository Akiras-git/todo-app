// カバレッジの集計結果を Markdown の表にして、GitHub Actions の実行サマリーに書き出す
import { appendFileSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';

const summary = JSON.parse(readFileSync('coverage/coverage-summary.json', 'utf8'));
const { total, ...files } = summary;

const row = (name, data) =>
  `| ${name} | ${['statements', 'branches', 'functions', 'lines'].map((key) => `${data[key].pct}%`).join(' | ')} |`;

const markdown = [
  '## テストのカバレッジ',
  '',
  '| ファイル | 文 | 分岐 | 関数 | 行 |',
  '|---|--:|--:|--:|--:|',
  row('**全体**', total),
  ...Object.entries(files).map(([path, data]) => row(relative(process.cwd(), path).replaceAll('\\', '/'), data)),
  '',
].join('\n');

// 手元で実行したときは、画面に表示する
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
} else {
  console.log(markdown);
}
