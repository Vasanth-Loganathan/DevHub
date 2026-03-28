import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Zap, Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email'
    if (!password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!validate()) return
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Invalid email or password'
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
          <p className="text-gray-500 mt-1">
            The workspace for developer teams
          </p>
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
                Email
              </label>
              <input
                type="email"
                className={`input-field ${errors.email ?
                  'border-red-400 focus:ring-red-500' : ''}`}
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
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
                  type={showPassword ? 'text' : 'password'}
                  className={`input-field pr-10 ${errors.password ?
                    'border-red-400 focus:ring-red-500' : ''}`}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2
                             -translate-y-1/2 text-gray-400
                             hover:text-gray-600">
                  {showPassword ?
                    <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.password}
                </p>
              )}
            </div>
            <label className="flex items-center gap-2
                              text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300
                           text-indigo-600 focus:ring-indigo-500"
              />
              Remember me
            </label>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex
                         items-center justify-center">
              {loading ? (
                <span className="w-5 h-5 border-2
                                 border-white/30 border-t-white
                                 rounded-full animate-spin" />
              ) : 'Login'}
            </button>
          </form>
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          <p className="text-sm text-center text-gray-500">
            Don't have an account?{' '}
            <Link to="/register"
              className="text-indigo-600 font-medium
                             hover:text-indigo-700">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}