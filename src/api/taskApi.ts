import { api } from './config';
import { Task, CreateTaskData, UpdateTaskData, ApiResponse } from '../types';

export const getTasks = async (): Promise<ApiResponse<Task[]>> => {
  const response = await api.get('/tasks');
  return response.data;
};

export const createTask = async (taskData: CreateTaskData): Promise<ApiResponse<Task>> => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

export const updateTask = async (taskData: UpdateTaskData): Promise<ApiResponse<Task>> => {
  const { id, ...data } = taskData;
  const response = await api.put(`/tasks/${id}`, data);
  return response.data;
};

export const deleteTask = async (taskId: string): Promise<ApiResponse<void>> => {
  const response = await api.delete(`/tasks/${taskId}`);
  return response.data;
};

export const updateTaskStatus = async (taskId: string, status: string): Promise<ApiResponse<Task>> => {
  const response = await api.patch(`/tasks/${taskId}/status`, { status });
  return response.data;
};