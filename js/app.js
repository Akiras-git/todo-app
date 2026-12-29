const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');

// タスク1件分の要素（チェックボックス・テキスト・削除ボタン）を作る
function createTodoItem(text) {
  const item = document.createElement('li');

  const label = document.createElement('label');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  // チェックの有無に合わせて取り消し線を切り替える
  checkbox.addEventListener('change', () => {
    item.classList.toggle('completed', checkbox.checked);
  });

  const span = document.createElement('span');
  span.textContent = text; // HTMLとして解釈させない

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = '削除';
  deleteButton.setAttribute('aria-label', `「${text}」を削除`);
  deleteButton.addEventListener('click', () => {
    item.remove();
    input.focus();
  });

  label.append(checkbox, span);
  item.append(label, deleteButton);
  return item;
}

// 入力されたテキストをリストの末尾に追加する
function addTodo(text) {
  list.appendChild(createTodoItem(text));
}

// ボタンのクリックと Enter キーの両方がここに来る
form.addEventListener('submit', (event) => {
  event.preventDefault(); // ページの再読み込みを防ぐ

  const text = input.value.trim();
  if (text === '') return; // 空白だけの入力は無視

  addTodo(text);
  input.value = '';
  input.focus();
});
