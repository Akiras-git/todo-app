import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

const textInput = () => screen.getByRole('textbox', { name: 'やること' });
const dueInput = () => screen.getByLabelText('期日（任意）');
const addButton = () => screen.getByRole('button', { name: '追加' });

/** 画面を表示し、指定したタスクを追加する */
async function setup(...texts: string[]) {
  const user = userEvent.setup();
  const view = render(<App />);
  for (const text of texts) {
    await user.type(textInput(), `${text}{Enter}`);
  }
  return { user, ...view };
}

describe('追加', () => {
  it('最初はタスクがないことを表示する', async () => {
    await setup();
    expect(screen.getByText('タスクはまだありません')).toBeInTheDocument();
  });

  it('ボタンで追加でき、入力欄が空に戻る', async () => {
    const { user } = await setup();
    await user.type(textInput(), '  牛乳を買う  ');
    fireEvent.change(dueInput(), { target: { value: '2027-01-15' } });
    await user.click(addButton());

    expect(screen.getByRole('listitem')).toHaveTextContent('牛乳を買う');
    expect(screen.getByLabelText('「牛乳を買う」の期日')).toHaveValue('2027-01-15');
    expect(textInput()).toHaveValue('');
    expect(textInput()).toHaveFocus();
    expect(dueInput()).toHaveValue('');
  });

  it('Enter キーでも追加できる', async () => {
    await setup('a', 'b');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('空白だけの入力は無視する', async () => {
    await setup('   ');
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('HTMLタグは文字のまま表示する', async () => {
    await setup('<b>x</b>');
    expect(screen.getByText('<b>x</b>')).toBeInTheDocument();
  });
});

describe('完了', () => {
  it('チェックで取り消し線と完了件数が切り替わる', async () => {
    const { user } = await setup('a', 'b');
    const checkbox = screen.getByRole('checkbox', { name: 'a' });

    await user.click(checkbox);
    expect(screen.getByText('a')).toHaveClass('line-through');
    expect(screen.getByText('2件中 1件完了')).toBeInTheDocument();

    await user.click(checkbox);
    expect(screen.getByText('a')).not.toHaveClass('line-through');
    expect(screen.getByText('2件中 0件完了')).toBeInTheDocument();
  });
});

describe('期日', () => {
  it('後から変更と消去ができる', async () => {
    await setup('a');
    const due = screen.getByLabelText('「a」の期日');

    fireEvent.change(due, { target: { value: '2027-02-01' } });
    expect(due).toHaveValue('2027-02-01');

    fireEvent.change(due, { target: { value: '' } });
    expect(due).toHaveValue('');
  });
});

describe('メモ', () => {
  const memoButton = (name: string) => screen.getByRole('button', { name: new RegExp(`「${name}」のメモ`) });
  const memoField = (name: string) => screen.getByRole('textbox', { name: `「${name}」のメモ内容` });

  it('ボタンで入力欄を開閉できる', async () => {
    const { user } = await setup('a');
    expect(memoButton('a')).toHaveAttribute('aria-expanded', 'false');

    await user.click(memoButton('a'));
    expect(memoField('a')).toHaveFocus();

    await user.click(memoButton('a'));
    expect(screen.queryByRole('textbox', { name: '「a」のメモ内容' })).not.toBeInTheDocument();
  });

  it('複数行を入力でき、閉じても入力ありと分かる', async () => {
    const { user } = await setup('a', 'b');
    await user.click(memoButton('a'));
    await user.type(memoField('a'), '1行目{Enter}2行目');
    expect(memoField('a')).toHaveValue('1行目\n2行目');
    await user.click(memoButton('a'));

    expect(memoButton('a')).toHaveTextContent('メモ ●');
    expect(memoButton('b')).not.toHaveTextContent('●');
  });

  it('開き直してもメモが残り、消すと入力なしに戻る', async () => {
    const { user, unmount } = await setup('a');
    await user.click(memoButton('a'));
    await user.type(memoField('a'), '覚え書き');
    unmount();

    render(<App />);
    await user.click(memoButton('a'));
    expect(memoField('a')).toHaveValue('覚え書き');

    await user.clear(memoField('a'));
    expect(memoButton('a')).not.toHaveTextContent('●');
  });
});

describe('削除', () => {
  it('選んだタスクだけを削除し、入力欄にフォーカスを戻す', async () => {
    const { user } = await setup('a', 'b');
    await user.click(screen.getByRole('button', { name: '「a」を削除' }));

    expect(screen.queryByText('a')).not.toBeInTheDocument();
    expect(screen.getByText('b')).toBeInTheDocument();
    expect(textInput()).toHaveFocus();
  });
});

describe('保存', () => {
  it('開き直しても、追加・完了・期日・削除の結果が残る', async () => {
    const { user, unmount } = await setup('a', 'b');
    await user.click(screen.getByRole('checkbox', { name: 'a' }));
    fireEvent.change(screen.getByLabelText('「a」の期日'), { target: { value: '2027-03-31' } });
    await user.click(screen.getByRole('button', { name: '「b」を削除' }));
    unmount();

    render(<App />);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('checkbox', { name: 'a' })).toBeChecked();
    expect(screen.getByLabelText('「a」の期日')).toHaveValue('2027-03-31');
  });
});
