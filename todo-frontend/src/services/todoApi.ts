import type { ApiResponse, CreateTodoInput, UpdateTodoInput, Todo } from '../types/todo';

const API_BASE = '/api/todos';

async function handleResponse<T>(response: Response): Promise<T> {
  const json: ApiResponse<T> = await response.json();
  if (!json.success) {
    throw new Error(json.error?.message || 'An error occurred');
  }
  return json.data;
}

export const todoApi = {
  getAll: async (): Promise<Todo[]> => {
    const response = await fetch(API_BASE);
    return handleResponse<Todo[]>(response);
  },

  create: async (data: CreateTodoInput): Promise<Todo> => {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Todo>(response);
  },

  update: async (id: number, data: UpdateTodoInput): Promise<Todo> => {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Todo>(response);
  },

  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },

  toggle: async (id: number): Promise<Todo> => {
    const response = await fetch(`${API_BASE}/${id}/toggle`, {
      method: 'PATCH',
    });
    return handleResponse<Todo>(response);
  },
};
