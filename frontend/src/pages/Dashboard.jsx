import { useAuth } from '../AuthContext'

export default function Dashboard() {
  const { user, logout } = useAuth()
  return (
    <main className="card">
      <h1>My lists</h1>
      <p className="muted">Signed in as {user.email}</p>
      <button onClick={logout}>Log out</button>
    </main>
  )
}
