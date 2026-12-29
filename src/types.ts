export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  /** YYYY-MM-DD 形式。未設定は空文字 */
  dueDate: string;
}
