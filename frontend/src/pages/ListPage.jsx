import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import ItemRow from '../components/ItemRow'

export default function ListPage() {
  const { id } = useParams()
  const [list, setList] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [newText, setNewText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.getList(id)
      .then(setList)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="center">Loading...</p>

  if (notFound) {
    return (
      <main className="card">
        <p>List not found.</p>
        <Link to="/">Back to my lists</Link>
      </main>
    )
  }

  const setItems = (items) => setList({ ...list, items })
  const replaceItem = (updated) =>
    setItems(list.items.map((i) => (i.id === updated.id ? updated : i)))

  const openItems = list.items.filter((i) => !i.done)
  const doneItems = list.items.filter((i) => i.done)
  const sorted = [...openItems, ...doneItems]

  async function handleAdd(e) {
    e.preventDefault()
    setError('')
    try {
      const item = await api.addItem(list.id, newText)
      setItems([...list.items, item])
      setNewText('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleToggle(item) {
    setError('')
    try {
      replaceItem(await api.updateItem(item.id, { done: !item.done }))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSave(itemId, text) {
    setError('')
    try {
      replaceItem(await api.updateItem(itemId, { text }))
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function handleDelete(item) {
    setError('')
    try {
      await api.deleteItem(item.id)
      setItems(list.items.filter((i) => i.id !== item.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="card">
      <Link to="/" className="back">&larr; My lists</Link>
      <header className="top">
        <div>
          <h1>{list.name}</h1>
          <p className="muted">{openItems.length} open</p>
        </div>
      </header>

      <form className="inline-form" onSubmit={handleAdd}>
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add an item"
          aria-label="New item"
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {sorted.length === 0 ? (
        <p className="muted">No items yet. Add your first one above.</p>
      ) : (
        <ul className="rows">
          {sorted.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onToggle={handleToggle}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </main>
  )
}
