const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');

// タスク1件分の要素（チェックボックス・テキスト・削除ボタン）を作る
function createTodoItem(text, completed) {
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
  item.append(label, deleteButton);
  return item;
}

// タスクをリストの末尾に追加する
function addTodo(text, completed = false) {
  list.appendChild(createTodoItem(text, completed));
}

// 画面に表示されているタスクをそのまま保存する
function saveList() {
  const todos = [...list.children].map((item) => ({
    text: item.querySelector('span').textContent,
    completed: item.querySelector('input').checked,
  }));
  saveTodos(todos);
}

// ボタンのクリックと Enter キーの両方がここに来る
form.addEventListener('submit', (event) => {
  event.preventDefault(); // ページの再読み込みを防ぐ

  const text = input.value.trim();
  if (text === '') return; // 空白だけの入力は無視

  addTodo(text);
  saveList();
  input.value = '';
  input.focus();
});

// ページを開いたときに、保存されたタスクを復元する
for (const todo of loadTodos()) {
  addTodo(todo.text, todo.completed === true);
}
