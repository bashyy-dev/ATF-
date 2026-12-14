import { useEffect, useRef, useState } from 'react'
import { MoreIcon, PencilIcon, TrashIcon } from './icons'

export default function ItemRow({ item, onToggle, onRename, onDelete }) {
  const [mode, setMode] = useState('view')
  const [menuOpen, setMenuOpen] = useState(false)
  const [text, setText] = useState(item.text)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    function closeOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    function closeOnEscape(e) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', closeOutside)
    document.addEventListener('touchstart', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOutside)
      document.removeEventListener('touchstart', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  async function run(action) {
    if (busy) return false
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  function startRename() {
    setText(item.text)
    setError('')
    setMenuOpen(false)
    setMode('rename')
  }

  function startDelete() {
    setError('')
    setMenuOpen(false)
    setMode('delete')
  }

  function cancel() {
    setError('')
    setMode('view')
  }

  async function saveRename(e) {
    e.preventDefault()
    if (!text.trim()) {
      setError('Task name can’t be empty')
      return
    }
    const ok = await run(() => onRename(item.id, text))
    if (ok) setMode('view')
  }

  return (
    <li className={'task-row' + (item.done ? ' done' : '')}>
      {mode === 'rename' ? (
        <form className="task-rename" onSubmit={saveRename} noValidate>
          <input
            className="dash-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Task name"
            maxLength={500}
            autoFocus
          />
          <div className="rename-actions">
            <button type="submit" className="dash-btn primary small" disabled={busy}>
              {busy ? 'Saving...' : 'Save'}
            </button>
            <button type="button" className="dash-btn soft small" onClick={cancel} disabled={busy}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="task-main">
          <label className="task-check-wrap">
            <input
              type="checkbox"
              className="task-check"
              checked={item.done}
              disabled={busy}
              onChange={() => run(() => onToggle(item))}
              aria-label={(item.done ? 'Mark as open: ' : 'Mark as completed: ') + item.text}
            />
          </label>
          <span className="task-text">{item.text}</span>
          <div className="menu" ref={menuRef}>
            <button
              type="button"
              className="icon-circle"
              aria-label={'Options for ' + item.text}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <MoreIcon />
            </button>
            {menuOpen && (
              <div className="menu-pop" role="menu">
                <button type="button" role="menuitem" onClick={startRename}>
                  <PencilIcon /> Rename
                </button>
                <button type="button" role="menuitem" className="danger" onClick={startDelete}>
                  <TrashIcon /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'delete' && (
        <div className="confirm" role="alertdialog" aria-label={'Delete ' + item.text}>
          <p>Delete <strong>{item.text}</strong>? This can’t be undone.</p>
          <div className="confirm-actions">
            <button type="button" className="dash-btn soft small" onClick={cancel} disabled={busy}>
              Cancel
            </button>
            <button
              type="button"
              className="dash-btn danger small"
              onClick={() => run(() => onDelete(item.id))}
              disabled={busy}
            >
              {busy ? 'Deleting...' : 'Delete task'}
            </button>
          </div>
        </div>
      )}

      {error && <p className="card-error" role="alert">{error}</p>}
    </li>
  )
}
