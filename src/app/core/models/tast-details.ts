export interface TaskDetails {
  totalTasks: number;
  columnCounts: BoardColumnTaskCount[];
}

export interface BoardColumnTaskCount {
  boardColumnId: number;
  boardColumnKey: string;
  boardColumnName: string;
  taskCount: number;
  color: string;
  order: number;
}
