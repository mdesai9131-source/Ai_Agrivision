import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const HistoryPage = () => {
  const [history, setHistory] = useState([])

  useEffect(() => {
    const loadHistory = async () => {
      const token = localStorage.getItem('aiAgrivisionToken')
      const response = await fetch('http://localhost:5000/api/predictions', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setHistory(data.predictions || [])
      }
    }

    loadHistory()
  }, [])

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
          <Link className="nav-item" to="/dashboard">🏡 Home</Link>
          <Link className="nav-item" to="/predict">🔍 Predict</Link>
          <Link className="nav-item active" to="/history">📜 History</Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <h1>Prediction History</h1>
        <div className="panel">
          {history.length === 0 ? (
            <p>No history yet. Run a prediction to save it.</p>
          ) : (
            <ul className="list">
              {history.map((item) => (
                <li key={item._id || item.id}>
                  <div>
                    <strong>{item.crop || 'Crop'}</strong>
                    <div>{item.result}</div>
                    <small>{item.treatment || 'Follow local agronomy guidance.'}</small>
                  </div>
                  <div className="text-right">
                    <strong>{item.confidence}</strong>
                    <div>{new Date(item.createdAt).toLocaleDateString()}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  )
}

export default HistoryPage
