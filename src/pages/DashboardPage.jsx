import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const DashboardPage = () => {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const storedUser = localStorage.getItem('aiAgrivisionUser')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('aiAgrivisionToken')
    localStorage.removeItem('aiAgrivisionUser')
    navigate('/login')
  }

  return (
    <div className="dashboard-page">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-icon">🌾</div>
          <div>
            <h2>AI Agrivision</h2>
            <p>Smart Farming</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <Link className="nav-item active" to="/dashboard">🏡 Home</Link>
          <Link className="nav-item" to="/predict">🔍 Predict</Link>
          <Link className="nav-item" to="/history">📜 History</Link>
          <button type="button" className="nav-item logout-btn" onClick={handleLogout}>↩ Logout</button>
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <p className="topbar-label">Dashboard</p>
            <h1>Welcome back{user?.name ? `, ${user.name}` : ''}</h1>
          </div>
          <div className="user-chip">🌱 Ready for today’s insights</div>
        </header>

        <section className="hero-card">
          <div>
            <p className="eyebrow">Real-life farm support</p>
            <h3>Upload a crop photo, detect disease instantly, and get nearby agri guidance.</h3>
            <p>AI Agrivision helps farmers with diagnosis, treatment suggestions, and local support in a simple workflow.</p>
          </div>
          <Link to="/predict" className="primary-btn">Start Diagnosis</Link>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h4>Farmer workflow</h4>
            <span>End-to-end</span>
          </div>
          <div className="workflow-list">
            <div className="workflow-pill">Register and sign in</div>
            <div className="workflow-pill">Capture or upload leaf image</div>
            <div className="workflow-pill">Get AI disease diagnosis</div>
            <div className="workflow-pill">Receive treatment guidance</div>
            <div className="workflow-pill">View nearby agri support</div>
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <p>Healthy Crops</p>
            <h3>84%</h3>
            <span>+6.2%</span>
          </article>
          <article className="stat-card">
            <p>Diseases Detected</p>
            <h3>12</h3>
            <span>+2 this week</span>
          </article>
          <article className="stat-card">
            <p>Predictions Today</p>
            <h3>48</h3>
            <span>+14%</span>
          </article>
        </section>
      </main>
    </div>
  )
}

export default DashboardPage
