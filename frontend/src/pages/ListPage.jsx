import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import ItemRow from '../components/ItemRow'
import { ArrowLeftIcon, PlusIcon } from '../components/icons'
import '../styles/dashboard.css'
import '../styles/tasks.css'

export default function ListPage() {
  const { id } = useParams()
  const [list, setList] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [newText, setNewText] = useState('')
  const [addError, setAddError] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    api.getList(id)
      .then(setList)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="center">Loading...</p>

  if (notFound) {
    return (
      <main className="task-page">
        <div className="empty">
          <strong>List not found</strong>
          <Link to="/" className="back-link">
            <ArrowLeftIcon /> My lists
          </Link>
        </div>
      </main>
    )
  }

  const updateItems = (change) =>
    setList((prev) => ({ ...prev, items: change(prev.items) }))

  const openItems = list.items.filter((i) => !i.done)
  const doneItems = list.items.filter((i) => i.done)
  const sorted = [...openItems, ...doneItems]

  async function handleAdd(e) {
    e.preventDefault()
    if (adding) return
    setAddError('')
    if (!newText.trim()) {
      setAddError('Task name is required')
      return
    }
    setAdding(true)
    try {
      const item = await api.addItem(list.id, newText)
      updateItems((items) => [...items, item])
      setNewText('')
    } catch (err) {
      setAddError(err.message)
    } finally {
      setAdding(false)
    }
  }

  async function handleToggle(item) {
    const updated = await api.updateItem(item.id, { done: !item.done })
    updateItems((items) => items.map((i) => (i.id === updated.id ? updated : i)))
  }

  async function handleRename(itemId, text) {
    const updated = await api.updateItem(itemId, { text })
    updateItems((items) => items.map((i) => (i.id === updated.id ? updated : i)))
  }

  async function handleDelete(itemId) {
    await api.deleteItem(itemId)
    updateItems((items) => items.filter((i) => i.id !== itemId))
  }

  return (
    <main className="task-page">
      <Link to="/" className="back-link">
        <ArrowLeftIcon /> My lists
      </Link>

      <header className="task-head">
        <h1>{list.name}</h1>
        <p>Manage your tasks.</p>
      </header>

      <div className="stat-cards">
        <div className="stat-card open">
          <span className="stat-num">{openItems.length}</span>
          <span className="stat-label">Open tasks</span>
        </div>
        <div className="stat-card done">
          <span className="stat-num">{doneItems.length}</span>
          <span className="stat-label">Completed tasks</span>
        </div>
      </div>

      <form className="create-form" onSubmit={handleAdd} noValidate>
        <input
          className="dash-input"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add a new task..."
          aria-label="New task"
          maxLength={500}
        />
        <button type="submit" className="dash-btn primary" disabled={adding}>
          <PlusIcon /> {adding ? 'Adding...' : 'Add task'}
        </button>
      </form>

      {addError && <p className="dash-alert" role="alert">{addError}</p>}

      {sorted.length === 0 ? (
        <div className="empty">
          <strong>No tasks yet</strong>
          Add your first task above.
        </div>
      ) : (
        <ul className="task-list">
          {sorted.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onToggle={handleToggle}
              onRename={handleRename}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </main>
  )
}
