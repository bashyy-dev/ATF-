import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon, MoreIcon, PencilIcon, TrashIcon } from './icons'

function plural(n, word) {
  return n + ' ' + word + (n === 1 ? '' : 's')
}

export default function ListCard({ list, onRename, onDelete }) {
  const [mode, setMode] = useState('view')
  const [menuOpen, setMenuOpen] = useState(false)
  const [name, setName] = useState(list.name)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const menuRef = useRef(null)

  const total = list.open_count + list.done_count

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

  function startRename() {
    setName(list.name)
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
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onRename(list.id, name)
      setMode('view')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onDelete(list.id)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <li className="list-card">
      <div className="list-card-head">
        {mode === 'rename' ? (
          <form className="rename-form" onSubmit={saveRename} noValidate>
            <input
              className="dash-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="List name"
              maxLength={100}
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
          <>
            <div className="list-card-title">
              <h3>{list.name}</h3>
              <p>{total === 0 ? 'No tasks yet' : plural(total, 'task') + ' in total'}</p>
            </div>
            <div className="menu" ref={menuRef}>
              <button
                type="button"
                className="icon-circle"
                aria-label={'Options for ' + list.name}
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
          </>
        )}
      </div>

      {mode !== 'rename' && (
        <div className="stats">
          <span className="stat open">{plural(list.open_count, 'open task')}</span>
          <span className="stat done">{plural(list.done_count, 'completed task')}</span>
        </div>
      )}

      {mode === 'delete' ? (
        <div className="confirm" role="alertdialog" aria-label={'Delete ' + list.name}>
          <p>
            Delete <strong>{list.name}</strong>?
            {total > 0 ? ' Its ' + plural(total, 'task') + ' will be deleted too.' : ''} This can’t be undone.
          </p>
          <div className="confirm-actions">
            <button type="button" className="dash-btn soft small" onClick={cancel} disabled={busy}>
              Cancel
            </button>
            <button type="button" className="dash-btn danger small" onClick={confirmDelete} disabled={busy}>
              {busy ? 'Deleting...' : 'Delete list'}
            </button>
          </div>
        </div>
      ) : mode === 'view' ? (
        <Link className="dash-btn primary block" to={'/lists/' + list.id}>
          Open list <ArrowRightIcon />
        </Link>
      ) : null}

      {error && <p className="card-error" role="alert">{error}</p>}
    </li>
  )
}
