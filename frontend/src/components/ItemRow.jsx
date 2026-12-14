import { useState } from 'react'

export default function ItemRow({ item, onToggle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(item.text)

  async function save(e) {
    e.preventDefault()
    const ok = await onSave(item.id, text)
    if (ok) setEditing(false)
  }

  function cancel() {
    setText(item.text)
    setEditing(false)
  }

  if (editing) {
    return (
      <li className="row">
        <form className="inline-form" onSubmit={save}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Item text"
            autoFocus
          />
          <button type="submit">Save</button>
          <button type="button" className="ghost" onClick={cancel}>Cancel</button>
        </form>
      </li>
    )
  }

  return (
    <li className={'row' + (item.done ? ' done' : '')}>
      <label className="check">
        <input
          type="checkbox"
          checked={item.done}
          onChange={() => onToggle(item)}
        />
        <span className="item-text">{item.text}</span>
      </label>
      <div className="row-actions">
        <button className="ghost" onClick={() => setEditing(true)}>Edit</button>
        <button className="danger" onClick={() => onDelete(item)}>Delete</button>
      </div>
    </li>
  )
}
