import { NavLink, Outlet } from 'react-router-dom'

function Layout() {
  return (
    <div className="app-layout">

      <aside className="sidebar">
        <h2 className="logo">TaskSpace</h2>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            🏠 Home
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            📋 Tasks
          </NavLink>
        </nav>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

    </div>
  )
}

export default Layout