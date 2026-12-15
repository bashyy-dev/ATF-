
export const API_BASE_URL = 'https://nukubi-todo.onrender.com'

async function request(method, path, body) {
  const options = {
    method,
    headers: {},
    credentials: 'include',
  }

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_BASE_URL}/api${path}`, options)
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.detail || 'Something went wrong')
    error.status = response.status
    throw error
  }

  return data
}

export const api = {
  register: (name, email, password) => request('POST', '/auth/register', { name, email, password }),
  login: (email, password) => request('POST', '/auth/login', { email, password }),
  logout: () => request('POST', '/auth/logout'),
  me: () => request('GET', '/auth/me'),

  getLists: () => request('GET', '/lists'),
  createList: (name) => request('POST', '/lists', { name }),
  getList: (id) => request('GET', `/lists/${id}`),
  renameList: (id, name) => request('PATCH', `/lists/${id}`, { name }),
  deleteList: (id) => request('DELETE', `/lists/${id}`),

  addItem: (listId, text) => request('POST', `/lists/${listId}/items`, { text }),
  updateItem: (id, changes) => request('PATCH', `/items/${id}`, changes),
  deleteItem: (id) => request('DELETE', `/items/${id}`),
}
