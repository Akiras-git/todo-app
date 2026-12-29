const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');

// 入力されたテキストをリストの末尾に追加する
function addTodo(text) {
  const item = document.createElement('li');
  item.textContent = text; // HTMLとして解釈させない
  list.appendChild(item);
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
