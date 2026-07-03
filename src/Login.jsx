import { useState } from 'react'

const initialForm = {
  email: '',
  password: '',
}

const Login = ({ onSwitch }) => {
  const [formData, setFormData] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const nextErrors = {}

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required.'
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(false)
      return
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const result = await response.json()
      if (!response.ok) {
        setErrors({ form: result.message })
        setSubmitted(false)
        return
      }

      setSubmitted(true)
      setErrors({})
    } catch {
      setErrors({ form: 'Unable to reach the server. Start the backend with npm run dev:server.' })
      setSubmitted(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-visual">
          <div className="badge">AI Agrivision</div>
          <h1>Welcome back</h1>
          <p>Access your dashboard and stay connected with smart farming tools.</p>
          <ul className="feature-list">
            <li>Smart crop insights</li>
            <li>Fast field updates</li>
            <li>Secure access</li>
          </ul>
        </div>

        <div className="auth-form-panel">
          <div className="tabs">
            <button type="button" className="tab active">
              Log in
            </button>
            <button type="button" className="tab" onClick={onSwitch}>
              Sign up
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            {errors.form && <div className="error-text">{errors.form}</div>}
            {submitted && <div className="success-box">Looks good! You can now continue to your dashboard.</div>}

            <button type="submit" className="submit-btn">
              Log in
            </button>
          </form>

          <p className="switch-text">
            Don&apos;t have an account?{' '}
            <button type="button" className="link-btn" onClick={onSwitch}>
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
