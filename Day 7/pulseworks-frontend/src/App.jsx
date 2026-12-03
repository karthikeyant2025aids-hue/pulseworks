import React, { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000/api/users';

const emptyForm = {
  name: '',
  email: '',
  age: '',
  role: 'student'
};

const getErrorMessage = (error) => {
  if (error instanceof TypeError) {
    return 'Cannot reach the API at localhost:5000. Start the backend and verify its database connection.';
  }
  return error.message;
};

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(API_URL);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not fetch users');
      setUsers(data);
    } catch (fetchError) {
      setError(getErrorMessage(fetchError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const createUser = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError('');
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, age: Number(form.age) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not create user');

      setUsers((current) => [...current, data]);
      setForm(emptyForm);
    } catch (createError) {
      setError(getErrorMessage(createError));
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not delete user');
      setUsers((current) => current.filter((user) => user._id !== id));
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <section className="form-card">
        <h1>Add New User</h1>

        {error && <p className="error">{error}</p>}

        <form onSubmit={createUser}>
          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label htmlFor="age">Age</label>
          <input
            id="age"
            name="age"
            type="number"
            min="1"
            value={form.age}
            onChange={handleChange}
            placeholder="Enter age"
            required
          />

          <label htmlFor="role">Role</label>
          <select id="role" name="role" value={form.role} onChange={handleChange}>
            <option value="student">student</option>
            <option value="teacher">teacher</option>
            <option value="admin">admin</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' : 'Create User'}
          </button>
        </form>
      </section>

      <section className="users-card">
        <div className="users-heading">
          <h2>Users</h2>
          <button type="button" className="refresh" onClick={fetchUsers} disabled={loading}>
            Refresh
          </button>
        </div>

        {loading && users.length === 0 ? (
          <p className="empty">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="empty">{error ? 'Users could not be loaded.' : 'No users yet.'}</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Age</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.age}</td>
                    <td>{user.role}</td>
                    <td>
                      <button
                        type="button"
                        className="delete"
                        onClick={() => deleteUser(user._id)}
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
