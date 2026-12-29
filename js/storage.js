// タスクの保存と読み込み（ブラウザの localStorage を使う）
// GitHub Pages では同じドメインの他のアプリと保存場所を共有するため、キーにアプリ名を付ける
const STORAGE_KEY = 'todo-app.todos';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// 保存されたタスクを { text, completed, dueDate } の配列で返す
function loadTodos() {
  try {
    const todos = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(todos)) return [];
    return todos
      .filter((todo) => typeof todo?.text === 'string')
      .map((todo) => ({
        text: todo.text,
        completed: todo.completed === true,
        // 以前の形式や壊れたデータは「期日なし」として扱う（type="date" の値は YYYY-MM-DD）
        dueDate: DATE_PATTERN.test(todo.dueDate) ? todo.dueDate : '',
      }));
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
