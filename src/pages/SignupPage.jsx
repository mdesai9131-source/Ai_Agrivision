import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const SignupPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.message || 'Signup failed')
      }

      localStorage.setItem('aiAgrivisionToken', result.token)
      localStorage.setItem('aiAgrivisionUser', JSON.stringify(result.user))
      setSuccess('Account created. Redirecting to your dashboard...')
      setTimeout(() => navigate('/dashboard'), 800)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-visual">
          <div className="badge">AI Agrivision</div>
          <h1>Create your account</h1>
          <p>Join AI Agrivision to monitor crops and get AI disease predictions.</p>
        </div>

        <div className="auth-form-panel">
          <h2>Signup</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" type="text" value={form.name} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
            </div>
            {error && <div className="error-text">{error}</div>}
            {success && <div className="success-box">{success}</div>}
            <button type="submit" className="submit-btn">Create account</button>
          </form>
          <p className="switch-text">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignupPage
