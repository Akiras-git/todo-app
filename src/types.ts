export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  /** YYYY-MM-DD 形式。未設定は空文字 */
  dueDate: string;
  /** 未入力は空文字 */
  memo: string;
  /** 所属するセクション。未分類は空文字 */
  sectionId: string;
}

export interface Section {
  id: string;
  name: string;
}

/** 一覧の表示形式（list: リスト、board: カンバン） */
export type View = 'list' | 'board';
