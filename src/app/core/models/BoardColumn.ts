export interface BoardColumn<T> {
  id: string;
  name: string;
  // itemCount: number;
  data: T[];
}
