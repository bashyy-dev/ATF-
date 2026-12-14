import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'

function ListRow({ list, onRename, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(list.name)

  async function save(e) {
    e.preventDefault()
    const ok = await onRename(list.id, name)
    if (ok) setEditing(false)
  }

  if (editing) {
    return (
      <li className="row">
        <form className="inline-form" onSubmit={save}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="List name"
            autoFocus
          />
          <button type="submit">Save</button>
          <button type="button" className="ghost" onClick={() => { setName(list.name); setEditing(false) }}>
            Cancel
          </button>
        </form>
      </li>
    )
  }

  return (
    <li className="row">
      <Link to={'/lists/' + list.id} className="row-main">
        <span className="row-title">{list.name}</span>
        <span className="badge">{list.open_count} open</span>
      </Link>
      <div className="row-actions">
        <button className="ghost" onClick={() => setEditing(true)}>Rename</button>
        <button className="danger" onClick={() => onDelete(list)}>Delete</button>
      </div>
    </li>
  )
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [lists, setLists] = useState([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.getLists()
      .then(setLists)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      const created = await api.createList(newName)
      setLists([...lists, created])
      setNewName('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleRename(id, name) {
    setError('')
    try {
      const updated = await api.renameList(id, name)
      setLists(lists.map((l) => (l.id === id ? updated : l)))
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function handleDelete(list) {
    if (!window.confirm('Delete "' + list.name + '" and all its items?')) return
    setError('')
    try {
      await api.deleteList(list.id)
      setLists(lists.filter((l) => l.id !== list.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="card">
      <header className="top">
        <div>
          <h1>My lists</h1>
          <p className="muted">{user.name || user.email}</p>
        </div>
        <button className="ghost" onClick={logout}>Log out</button>
      </header>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New list name"
          aria-label="New list name"
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : lists.length === 0 ? (
        <p className="muted">No lists yet. Create your first one above.</p>
      ) : (
        <ul className="rows">
          {lists.map((list) => (
            <ListRow key={list.id} list={list} onRename={handleRename} onDelete={handleDelete} />
          ))}
        </ul>
      )}
    </main>
  )
}
