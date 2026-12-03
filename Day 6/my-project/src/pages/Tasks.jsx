import { useEffect, useState } from 'react'

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchTasks() {
      try {
        const response = await fetch(
          'https://jsonplaceholder.typicode.com/todos'
        )

        if (!response.ok) {
          throw new Error('Failed to fetch tasks')
        }

        const data = await response.json()

        setTasks(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [])

  if (loading) {
    return <h2>Loading tasks...</h2>
  }

  if (error) {
    return <h2 className="error-message">{error}</h2>
  }

  return (
    <div>
      <h1 className="page-title">My Tasks</h1>

      <p className="page-description">
        View and manage your tasks.
      </p>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Task Title</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.id}</td>

                <td>{task.title}</td>

                <td>
                  <span
                    className={
                      task.completed
                        ? 'status completed'
                        : 'status pending'
                    }
                  >
                    {task.completed
                      ? 'Completed'
                      : 'Pending'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Tasks