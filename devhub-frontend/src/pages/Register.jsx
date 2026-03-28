import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Zap, Eye, EyeOff } from 'lucide-react'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '',
    password: '', confirm: '', terms: false
  })
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Full name is required'
    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email))
      e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 8)
      e.password = 'Minimum 8 characters'
    if (form.password !== form.confirm)
      e.confirm = 'Passwords do not match'
    if (!form.terms)
      e.terms = 'You must agree to the Terms of Service'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    setError('')
    if (!validate()) return
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex
                    items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center
                          w-12 h-12 bg-indigo-600 rounded-xl mb-4">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            DevHub
          </h1>
          <p className="text-gray-500 mt-1">Create your account</p>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="text-sm text-red-600 bg-red-50
                              rounded-lg px-3 py-2">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                Full Name
              </label>
              <input
                className={`input-field ${errors.name ?
                  'border-red-400' : ''}`}
                placeholder="John Doe"
                value={form.name}
                onChange={e => set('name', e.target.value)}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.name}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                className={`input-field ${errors.email ?
                  'border-red-400' : ''}`}
                placeholder="you@company.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className={`input-field pr-10 ${errors.password ?
                    'border-red-400' : ''}`}
                  placeholder="Min 8 characters"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2
                             -translate-y-1/2 text-gray-400
                             hover:text-gray-600">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.password}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium
                                text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                className={`input-field ${errors.confirm ?
                  'border-red-400' : ''}`}
                placeholder="Re-enter password"
                value={form.confirm}
                onChange={e => set('confirm', e.target.value)}
              />
              {errors.confirm && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.confirm}
                </p>
              )}
            </div>
            <label className="flex items-start gap-2
                              text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={form.terms}
                onChange={e => set('terms', e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-gray-300
                           text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                I agree to the{' '}
                <a href="#"
                  className="text-indigo-600 hover:underline">
                  Terms of Service
                </a>
              </span>
            </label>
            {errors.terms && (
              <p className="text-xs text-red-500">{errors.terms}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex
                         items-center justify-center">
              {loading ? (
                <span className="w-5 h-5 border-2
                                 border-white/30 border-t-white
                                 rounded-full animate-spin" />
              ) : 'Register'}
            </button>
          </form>
          <p className="text-sm text-center text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login"
              className="text-indigo-600 font-medium
                             hover:text-indigo-700">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}