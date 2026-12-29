const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dueInput = document.getElementById('todo-due');
const list = document.getElementById('todo-list');

// タスク1件分の要素（チェックボックス・テキスト・期日・削除ボタン）を作る
function createTodoItem(text, completed, dueDate) {
  const item = document.createElement('li');
  item.classList.toggle('completed', completed);

  const label = document.createElement('label');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = completed;
  // チェックの有無に合わせて取り消し線を切り替える
  checkbox.addEventListener('change', () => {
    item.classList.toggle('completed', checkbox.checked);
    saveList();
  });

  const span = document.createElement('span');
  span.textContent = text; // HTMLとして解釈させない

  // 期日は各行で後から変更・消去できる
  const due = document.createElement('input');
  due.type = 'date';
  due.className = 'due-date';
  due.value = dueDate;
  due.setAttribute('aria-label', `「${text}」の期日`);
  due.addEventListener('change', saveList);

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = '削除';
  deleteButton.setAttribute('aria-label', `「${text}」を削除`);
  deleteButton.addEventListener('click', () => {
    item.remove();
    saveList();
    input.focus();
  });

  label.append(checkbox, span);
  item.append(label, due, deleteButton);
  return item;
}

// タスクをリストの末尾に追加する
function addTodo(text, completed = false, dueDate = '') {
  list.appendChild(createTodoItem(text, completed, dueDate));
}

// 画面に表示されているタスクをそのまま保存する
function saveList() {
  const todos = [...list.children].map((item) => ({
    text: item.querySelector('span').textContent,
    completed: item.querySelector('input[type="checkbox"]').checked,
    dueDate: item.querySelector('.due-date').value, // 未設定は空文字
  }));
  saveTodos(todos);
}

// ボタンのクリックと Enter キーの両方がここに来る
form.addEventListener('submit', (event) => {
  event.preventDefault(); // ページの再読み込みを防ぐ

  const text = input.value.trim();
  if (text === '') return; // 空白だけの入力は無視

  addTodo(text, false, dueInput.value);
  saveList();
  input.value = '';
  dueInput.value = '';
  input.focus();
});

// ページを開いたときに、保存されたタスクを復元する
for (const todo of loadTodos()) {
  const dueDate = typeof todo.dueDate === 'string' ? todo.dueDate : '';
  addTodo(todo.text, todo.completed === true, dueDate);
}
