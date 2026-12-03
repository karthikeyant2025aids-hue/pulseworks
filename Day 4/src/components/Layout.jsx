import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  const linkClass = ({ isActive }) => isActive ? "nav-link active" : "nav-link";
  return <div className="app">
    <aside className="sidebar"><h2>Task Workspace</h2>
      <NavLink end to="/" className={linkClass}>Home</NavLink>
      <NavLink to="/tasks" className={linkClass}>Tasks</NavLink>
    </aside>
    <main className="content"><Outlet /></main>
  </div>;
}