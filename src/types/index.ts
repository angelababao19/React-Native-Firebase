export type Task = {
  id: string;
  title: string;
  userId: string;
  createdAt: any;
  completed: boolean;
  dueDate?: string;
};