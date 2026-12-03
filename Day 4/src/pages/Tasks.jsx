import { useEffect, useState } from "react";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTasks() {
      try {
        const response = await fetch("https://jsonplaceholder.typicode.com/todos");
        if (!response.ok) throw new Error("Could not fetch tasks");
        setTasks(await response.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, []);

  if (loading) return <p>Loading tasks...</p>;
  if (error) return <p>{error}</p>;

  return <section><h1>Tasks</h1><table><thead><tr><th>ID</th><th>Task Title</th><th>Status</th></tr></thead>
    <tbody>{tasks.map(task => <tr key={task.id}><td>{task.id}</td><td>{task.title}</td><td>{task.completed ? "Completed" : "Pending"}</td></tr>)}</tbody>
  </table></section>;
}