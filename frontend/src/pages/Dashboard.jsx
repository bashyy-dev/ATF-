import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import ListCard from '../components/ListCard'
import { LogoutIcon, PlusIcon } from '../components/icons'
import '../styles/dashboard.css'

function firstName(user) {
  const name = (user.name || '').trim()
  if (name) return name.split(/\s+/)[0]
  return user.email.split('@')[0]
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [lists, setLists] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [newName, setNewName] = useState('')
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    api.getLists()
      .then(setLists)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    if (creating) return
    setCreateError('')
    setCreating(true)
    try {
      const created = await api.createList(newName)
      setLists((prev) => [...prev, created])
      setNewName('')
    } catch (err) {
      setCreateError(err.message)
    } finally {
      setCreating(false)
    }
  }

  async function handleRename(id, name) {
    const updated = await api.renameList(id, name)
    setLists((prev) => prev.map((l) => (l.id === id ? updated : l)))
  }

  async function handleDelete(id) {
    await api.deleteList(id)
    setLists((prev) => prev.filter((l) => l.id !== id))
  }

  const initial = firstName(user).charAt(0).toUpperCase()

  return (
    <main className="dash">
      <header className="welcome">
        <div className="avatar" aria-hidden="true">{initial}</div>
        <div className="welcome-text">
          <h1>Welcome, {firstName(user)}!</h1>
          <p>Stay organised. Get things done.</p>
        </div>
        <button type="button" className="dash-btn soft small logout" onClick={logout} aria-label="Log out">
          <LogoutIcon /> <span>Log out</span>
        </button>
      </header>

      <section className="lists-section" aria-labelledby="lists-title">
        <div className="section-head">
          <h2 id="lists-title">My lists</h2>
          {!loading && !loadError && (
            <span className="count">{lists.length} {lists.length === 1 ? 'list' : 'lists'}</span>
          )}
        </div>

        <form className="create-form" onSubmit={handleCreate} noValidate>
          <input
            className="dash-input"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Give your list a name..."
            aria-label="New list name"
            maxLength={100}
          />
          <button type="submit" className="dash-btn primary" disabled={creating}>
            <PlusIcon /> {creating ? 'Adding...' : 'Add list'}
          </button>
        </form>

        {createError && <p className="dash-alert" role="alert">{createError}</p>}
        {loadError && <p className="dash-alert" role="alert">{loadError}</p>}

        {loading ? (
          <p className="muted-text">Loading your lists...</p>
        ) : lists.length === 0 && !loadError ? (
          <div className="empty">
            <strong>No lists yet</strong>
            Create your first list above to get started.
          </div>
        ) : (
          <ul className="list-grid">
            {lists.map((list) => (
              <ListCard key={list.id} list={list} onRename={handleRename} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
