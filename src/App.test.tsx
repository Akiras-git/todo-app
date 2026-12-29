import { createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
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

describe('セクション', () => {
  const region = (name: string) => screen.getByRole('region', { name });

  async function addSection(user: ReturnType<typeof userEvent.setup>, name: string) {
    await user.type(screen.getByRole('textbox', { name: 'セクション名' }), `${name}{Enter}`);
  }

  it('追加すると、未分類と新しいセクションに分かれて表示する', async () => {
    const { user } = await setup('a');
    await addSection(user, '  仕事  ');

    expect(within(region('未分類')).getByText('a')).toBeInTheDocument();
    expect(within(region('仕事')).queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'セクション名' })).toHaveValue('');
  });

  it('空白、重複、「未分類」という名前は追加しない', async () => {
    const { user } = await setup();
    for (const name of ['仕事', '仕事', '   ', '未分類']) await addSection(user, name);

    expect(screen.getAllByRole('region').map((el) => el.getAttribute('aria-label'))).toEqual(['未分類', '仕事']);
  });

  it('開き直してもセクションと所属が残る', async () => {
    localStorage.setItem('todo-app.sections', JSON.stringify([{ id: 's1', name: '仕事' }]));
    localStorage.setItem('todo-app.todos', JSON.stringify([{ text: '報告', sectionId: 's1' }, { text: '迷子', sectionId: 'none' }]));
    await setup();

    expect(within(region('仕事')).getByText('報告')).toBeInTheDocument();
    expect(within(region('未分類')).getByText('迷子')).toBeInTheDocument();
  });

  it('削除しても、他のセクションのタスクは移らない', async () => {
    localStorage.setItem('todo-app.sections', JSON.stringify([{ id: 's1', name: '仕事' }, { id: 's2', name: '家' }]));
    localStorage.setItem('todo-app.todos', JSON.stringify([{ text: '掃除', sectionId: 's2' }]));
    const { user } = await setup();
    await user.click(screen.getByRole('button', { name: 'セクション「仕事」を削除' }));

    expect(within(region('家')).getByText('掃除')).toBeInTheDocument();
  });

  it('削除すると、中のタスクは未分類に移る', async () => {
    localStorage.setItem('todo-app.sections', JSON.stringify([{ id: 's1', name: '仕事' }, { id: 's2', name: '家' }]));
    localStorage.setItem('todo-app.todos', JSON.stringify([{ text: '報告', sectionId: 's1' }]));
    const { user } = await setup();
    await user.click(screen.getByRole('button', { name: 'セクション「仕事」を削除' }));

    expect(screen.queryByRole('region', { name: '仕事' })).not.toBeInTheDocument();
    expect(within(region('未分類')).getByText('報告')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('todo-app.todos')!)[0].sectionId).toBe('');
  });
});

describe('表示の切り替え', () => {
  const viewButton = (name: string) => screen.getByRole('button', { name });

  it('最初はリスト表示', async () => {
    await setup('a');
    expect(viewButton('リスト')).toHaveAttribute('aria-pressed', 'true');
    expect(viewButton('カンバン')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByTestId('board')).not.toBeInTheDocument();
  });

  it('カンバンにすると、セクションを列として表示する', async () => {
    const { user } = await setup('a');
    await user.click(viewButton('カンバン'));

    const board = screen.getByTestId('board');
    expect(within(board).getByRole('region', { name: '未分類' })).toHaveTextContent('a');
    expect(viewButton('カンバン')).toHaveAttribute('aria-pressed', 'true');

    await user.click(viewButton('リスト'));
    expect(screen.queryByTestId('board')).not.toBeInTheDocument();
  });

  it('開き直しても選んだ表示が残る', async () => {
    const { user, unmount } = await setup('a');
    await user.click(viewButton('カンバン'));
    unmount();

    render(<App />);
    expect(screen.getByTestId('board')).toBeInTheDocument();
  });
});

describe.each(['リスト', 'カンバン'])('ドラッグで移動（%s表示）', (viewName) => {
  const region = (name: string) => screen.getByRole('region', { name });
  const handle = (name: string) => screen.getByLabelText(`「${name}」をドラッグして移動`);
  const dataTransfer = { setData: () => {}, setDragImage: () => {} };

  async function prepare() {
    localStorage.setItem('todo-app.sections', JSON.stringify([{ id: 's1', name: '仕事' }]));
    localStorage.setItem('todo-app.todos', JSON.stringify([{ text: 'a', memo: 'm' }, { text: 'b', sectionId: 's1' }]));
    const context = await setup();
    await context.user.click(screen.getByRole('button', { name: viewName }));
    return context;
  }

  function drag(name: string, to: string) {
    fireEvent.dragStart(handle(name), { dataTransfer });
    fireEvent.dragOver(region(to), { dataTransfer });
    fireEvent.drop(region(to), { dataTransfer });
  }

  it('別のセクションにドロップすると移動し、末尾に並ぶ', async () => {
    await prepare();
    drag('a', '仕事');

    const items = within(region('仕事')).getAllByRole('listitem');
    expect(items.map((item) => item.querySelector('label')!.textContent)).toEqual(['b', 'a']);
    expect(within(region('未分類')).queryByRole('listitem')).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('todo-app.todos')!)[1]).toMatchObject({ text: 'a', memo: 'm', sectionId: 's1' });
  });

  it('未分類に戻せる', async () => {
    await prepare();
    drag('b', '未分類');
    expect(within(region('未分類')).getByText('b')).toBeInTheDocument();
  });

  it('同じセクションにドロップしても順番は変わらない', async () => {
    await prepare();
    drag('a', '未分類');
    expect(JSON.parse(localStorage.getItem('todo-app.todos')!).map((t: { text: string }) => t.text)).toEqual(['a', 'b']);
  });

  it('ドラッグ中に重ねたセクションだけ枠線を付け、離れると消す', async () => {
    await prepare();
    fireEvent.dragOver(region('仕事'), { dataTransfer });
    expect(region('仕事')).not.toHaveClass('ring-2'); // タスク以外のドラッグには反応しない

    fireEvent.dragStart(handle('a'), { dataTransfer });
    fireEvent.dragOver(region('仕事'), { dataTransfer });
    expect(region('仕事')).toHaveClass('ring-2');

    fireEvent.dragLeave(region('仕事'));
    expect(region('仕事')).not.toHaveClass('ring-2');
  });

  it('セクション内の子要素に移っただけなら、枠線は残る', async () => {
    await prepare();
    fireEvent.dragStart(handle('a'), { dataTransfer });
    fireEvent.dragOver(region('仕事'), { dataTransfer });
    // jsdom には DragEvent がなく relatedTarget が渡らないため、直接設定する
    const leave = createEvent.dragLeave(region('仕事'));
    Object.defineProperty(leave, 'relatedTarget', { value: within(region('仕事')).getByRole('list') });
    fireEvent(region('仕事'), leave);
    expect(region('仕事')).toHaveClass('ring-2');
  });

  it('タスクの行が見つからなくても、移動できる', async () => {
    await prepare();
    vi.spyOn(Element.prototype, 'closest').mockReturnValueOnce(null);
    drag('a', '仕事');
    expect(within(region('仕事')).getByText('a')).toBeInTheDocument();
  });

  it('ドラッグを中止した後のドロップは無視する', async () => {
    await prepare();
    fireEvent.dragStart(handle('a'), { dataTransfer });
    fireEvent.dragEnd(handle('a'));
    fireEvent.drop(region('仕事'), { dataTransfer });
    expect(within(region('未分類')).getByText('a')).toBeInTheDocument();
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
