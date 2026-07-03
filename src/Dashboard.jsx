import { useState } from 'react'

const navItems = [
  { label: 'Home', icon: '🏡', active: true },
  { label: 'Predict', icon: '🔍' },
  { label: 'History', icon: '📜' },
  { label: 'Profile', icon: '👤' },
  { label: 'Logout', icon: '↩' },
]

const stats = [
  { title: 'Healthy Crops', value: '84%', change: '+6.2%' },
  { title: 'Diseases Detected', value: '12', change: '+2 this week' },
  { title: 'Predictions Today', value: '48', change: '+14%' },
]

const Dashboard = () => {
  const [activeItem, setActiveItem] = useState('Home')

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
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`nav-item ${activeItem === item.label ? 'active' : ''}`}
              onClick={() => setActiveItem(item.label)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <p className="topbar-label">Dashboard</p>
            <h1>Welcome back, Farmer</h1>
          </div>
          <div className="user-chip">🌱 Ready for today’s insights</div>
        </header>

        <section className="hero-card">
          <div>
            <p className="eyebrow">AI Crop Prediction</p>
            <h3>Upload a crop image to detect disease instantly.</h3>
            <p>Get fast analysis and recommendations for healthier fields.</p>
          </div>
          <button type="button" className="primary-btn">Predict Now</button>
        </section>

        <section className="stats-grid">
          {stats.map((stat) => (
            <article key={stat.title} className="stat-card">
              <p>{stat.title}</p>
              <h3>{stat.value}</h3>
              <span>{stat.change}</span>
            </article>
          ))}
        </section>

        <section className="content-grid">
          <article className="panel">
            <div className="panel-header">
              <h4>Recent Predictions</h4>
              <button type="button">View All</button>
            </div>
            <ul className="list">
              <li><strong>Tomato Leaf</strong><span>Healthy</span></li>
              <li><strong>Wheat Field</strong><span>Blight Risk</span></li>
              <li><strong>Maize Crop</strong><span>Healthy</span></li>
            </ul>
          </article>

          <article className="panel">
            <div className="panel-header">
              <h4>Disease Result</h4>
              <button type="button">Details</button>
            </div>
            <div className="result-box">
              <p className="result-label">Latest Scan</p>
              <h3>Leaf Spot Detected</h3>
              <p>Confidence: 92%</p>
              <p>Suggested action: Apply fungicide and improve irrigation.</p>
            </div>
          </article>
        </section>
      </main>
    </div>
  )
}

export default Dashboard
