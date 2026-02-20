export interface BoardColumn<T> {
  id: string;
  name: string;
  color?: string;
  data: T[];
}
