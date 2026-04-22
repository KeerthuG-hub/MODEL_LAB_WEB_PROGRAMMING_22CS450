import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/users'

const initialForm = { name: '', email: '', role: '', status: 'Active' }

function App() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editId, setEditId] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  const getUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch(API_URL)
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Error')
      setUsers(data.data)
    } catch (err) {
      setMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getUsers()
  }, [])

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const reset = () => {
    setForm(initialForm)
    setEditId('')
  }

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')

    if (!form.name || !form.email || !form.role) {
      setMsg('Fill all fields')
      return
    }

    if (!form.email.includes('@')) {
      setMsg('Enter valid email')
      return
    }

    try {
      const res = await fetch(editId ? `${API_URL}/${editId}` : API_URL, {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Error')
      setMsg(editId ? 'User updated' : 'User added')
      reset()
      getUsers()
    } catch (err) {
      setMsg(err.message)
    }
  }

  const editUser = (user) => {
    setEditId(user._id)
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    })
    setMsg('')
  }

  const deleteUser = async (id) => {
    setMsg('')
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Error')
      if (editId === id) reset()
      setMsg('User deleted')
      getUsers()
    } catch (err) {
      setMsg(err.message)
    }
  }

  return (
    <div className="app">
      <div className="box">
        {msg ? <p className="msg">{msg}</p> : null}
        <div className="layout">
          <div>
            <h1>{editId ? 'Edit User' : 'Add User'}</h1>
            <form onSubmit={submit} className="form">
              <input name="name" placeholder="Name" value={form.name} onChange={change} />
              <input name="email" placeholder="Email" value={form.email} onChange={change} />
              <input name="role" placeholder="Role" value={form.role} onChange={change} />
              <select name="status" value={form.status} onChange={change}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <div className="row">
                <button type="submit">{editId ? 'Update' : 'Add'}</button>
                {editId ? (
                  <button type="button" onClick={reset} className="light">
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </div>

          <div>
            <h2>Users</h2>
            {loading ? (
              <p>Loading...</p>
            ) : users.length === 0 ? (
              <p>No users</p>
            ) : (
              users.map((user) => (
                <div className="card" key={user._id}>
                  <p>{user.name}</p>
                  <p>{user.email}</p>
                  <p>{user.role}</p>
                  <p>{user.status}</p>
                  <div className="row">
                    <button type="button" onClick={() => editUser(user)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => deleteUser(user._id)} className="danger">
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
