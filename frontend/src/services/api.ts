const BASE_URL = '/api/v1';

async function request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('kosh_token');
  const headers = new Headers(options.headers || {});
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  headers.set('Content-Type', 'application/json');

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const responseData = await response.json();

  if (!response.ok) {
    throw new Error(responseData.message || 'An error occurred');
  }

  return responseData;
}

export const api = {
  // Auth
  register: (body: any) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),

  // Dashboard Data
  getDashboard: () => request('/kingdom/dashboard'),

  // Transactions
  getTransactions: () => request('/transactions'),
  createTransaction: (body: any) => request('/transactions', { method: 'POST', body: JSON.stringify(body) }),
  updateTransaction: (id: string, body: any) => request(`/transactions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteTransaction: (id: string) => request(`/transactions/${id}`, { method: 'DELETE' }),

  // Budgets
  getBudgets: () => request('/budgets'),
  setBudget: (body: any) => request('/budgets', { method: 'POST', body: JSON.stringify(body) }),

  // Savings
  createSavingsGoal: (body: any) => request('/savings', { method: 'POST', body: JSON.stringify(body) }),
  updateSavingsGoalProgress: (id: string, amount: number) => request(`/savings/${id}/progress`, { method: 'PATCH', body: JSON.stringify({ amount }) }),

  // Kingdom Missions
  claimMission: (id: string) => request(`/kingdom/missions/${id}/claim`, { method: 'POST' }),

  // AI Advisor
  askAdvisor: (message: string) => request('/ai/advise', { method: 'POST', body: JSON.stringify({ message }) })
};
