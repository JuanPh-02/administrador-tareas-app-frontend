import { api } from './config';
import { User, ApiResponse } from '../types';

export const loginUser = async (email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const registerUser = async (username: string, email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> => {
  const response = await api.post('/auth/register', { username, email, password });
  return response.data;
};

export const getCurrentUser = async (): Promise<ApiResponse<User>> => {
  const response = await api.get('/auth/me');
  return response.data;
};