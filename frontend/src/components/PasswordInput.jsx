import { useState } from 'react'
import { EyeIcon, EyeOffIcon, LockIcon } from './icons'

export default function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  invalid,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="input-wrap">
      <span className="input-icon"><LockIcon /></span>
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className="has-toggle"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={invalid ? id + '-error' : undefined}
      />
      <button
        type="button"
        className="icon-btn"
        onClick={() => setVisible((v) => !v)}
        onMouseDown={(e) => e.preventDefault()}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  )
}
