import { TaskDetails } from './tast-details';

export interface Project {
  id?: number;
  projectKey: string;
  name: string;
  description: string;
  startDate?: Date;
  dueDate?: Date;
  completed?: boolean;
  taskDetails: TaskDetails;
  boardColumnConfigs?: ProjectBoardColumnConfigRequest[];
}

export interface CreateProjectRequest {
  projectKey: string;
  name: string;
  description: string;
  startDate?: Date;
  dueDate?: Date;
  isCompleted?: boolean;
  boardColumnConfigs?: ProjectBoardColumnConfigRequest[];
}

export interface ProjectBoardColumnConfigRequest {
  boardColumnId?: number;
  customName?: string;
  customColor?: string;
  customOrder?: number;
  excluded?: boolean;
  default?: boolean;
}

export interface ProjectKeySuggestionResponse {
  suggestedKey: string;
  projectName: string;
}
