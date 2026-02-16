export interface TaskPage {
  data: Array<Task>;
  totalItems: number;
  totalPages: number;
  currentPage: number;
}
export interface Task {
  id: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  issueType: string;
  createdAt: string;
  updatedAt: string;
  startDate: string;
  dueDate: string;
  completionDate: string;
}

export type Status = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
