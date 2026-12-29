// タスクの保存と読み込み（ブラウザの localStorage を使う）
// GitHub Pages では同じドメインの他のアプリと保存場所を共有するため、キーにアプリ名を付ける
const STORAGE_KEY = 'todo-app.todos';

// 保存されたタスクを { text, completed, dueDate } の配列で返す
function loadTodos() {
  try {
    const todos = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(todos)) return [];
    return todos.filter((todo) => typeof todo?.text === 'string');
  } catch (error) {
    console.warn('タスクを読み込めませんでした', error);
    return [];
  }
}

function saveTodos(todos) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    // 容量超過などで保存できなくても、画面の操作は続けられるようにする
    console.warn('タスクを保存できませんでした', error);
  }
}
