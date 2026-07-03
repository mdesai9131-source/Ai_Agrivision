import { useState } from 'react'

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  agree: false,
}

const Signup = ({ onSwitch }) => {
  const [formData, setFormData] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const validate = () => {
    const nextErrors = {}

    if (!formData.name.trim()) {
      nextErrors.name = 'Full name is required.'
    }

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required.'
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      nextErrors.password = 'Use upper, lower case and a number.'
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    if (!formData.agree) {
      nextErrors.agree = 'Please accept the terms.'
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
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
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
          <h1>Create your account</h1>
          <p>Join AI Agrivision to manage crops, insights, and field operations.</p>
          <ul className="feature-list">
            <li>Smart crop insights</li>
            <li>Fast field updates</li>
            <li>Secure access</li>
          </ul>
        </div>

        <div className="auth-form-panel">
          <div className="tabs">
            <button type="button" className="tab" onClick={onSwitch}>
              Log in
            </button>
            <button type="button" className="tab active">
              Sign up
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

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
                placeholder="Create a secure password"
                value={formData.password}
                onChange={handleChange}
              />
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>

            <label className="checkbox-row">
              <input type="checkbox" name="agree" checked={formData.agree} onChange={handleChange} />
              <span>I agree to the terms and privacy policy.</span>
            </label>
            {errors.agree && <span className="error-text">{errors.agree}</span>}

            {errors.form && <div className="error-text">{errors.form}</div>}
            {submitted && <div className="success-box">Account details look valid. Your account is ready to create.</div>}

            <button type="submit" className="submit-btn">
              Create account
            </button>
          </form>

          <p className="switch-text">
            Already have an account?{' '}
            <button type="button" className="link-btn" onClick={onSwitch}>
              Log in
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup
