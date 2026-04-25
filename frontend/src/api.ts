import { NumberNode, Operation, User } from './types';

const API_BASE = process.env.REACT_APP_API_URL || '';

interface AuthResponse {
  user: User;
  token: string;
}

function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  async register(username: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return handle<AuthResponse>(res);
  },

  async login(username: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return handle<AuthResponse>(res);
  },

  async me(token: string): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: authHeaders(token),
    });
    return handle<{ user: User }>(res);
  },

  async listPosts(): Promise<{ nodes: NumberNode[] }> {
    const res = await fetch(`${API_BASE}/api/posts`);
    return handle<{ nodes: NumberNode[] }>(res);
  },

  async createStarting(
    operand: number,
    token: string,
  ): Promise<{ id: number }> {
    const res = await fetch(`${API_BASE}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify({ operand }),
    });
    return handle<{ id: number }>(res);
  },

  async createOperation(
    parentId: number,
    operation: Operation,
    operand: number,
    token: string,
  ): Promise<{ id: number; value: number }> {
    const res = await fetch(`${API_BASE}/api/posts/${parentId}/operations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify({ operation, operand }),
    });
    return handle<{ id: number; value: number }>(res);
  },
};
