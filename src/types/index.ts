export interface User {
  id: string;
  username: string;
  email: string;
}

export interface Task {
  id: string;
  name: string;
  description: string;
  status: TaskStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  sharedUsers?: SharedUser[];
}

export interface SharedUser {
  userId: string;
  username: string;
  role: UserRole;
}

export type TaskStatus = 'Pendiente' | 'En progreso' | 'Completada';
export type UserRole = 'VISOR' | 'EDITOR';

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface CreateTaskData {
  name: string;
  description: string;
  status?: TaskStatus;
}

export interface UpdateTaskData extends CreateTaskData {
  id: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}