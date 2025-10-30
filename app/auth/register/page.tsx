"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Zap, Eye, EyeOff } from "lucide-react"
import { supabase } from '@/lib/supabase'
import { apiService } from '@/lib/api'
import { useInviteCode } from '@/hooks/use-invite'

export default function RegisterPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    inviteCode: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [inviteCodeValid, setInviteCodeValid] = useState<boolean | null>(null)
  const { validateCode } = useInviteCode()

  useEffect(() => {
    setMounted(true)
    
    // 检查邀请码的优先级：URL参数 > localStorage > 空值
    const urlParams = new URLSearchParams(window.location.search)
    const inviteCodeFromUrl = urlParams.get('code')
    
    if (inviteCodeFromUrl) {
      // 优先使用URL中的邀请码
      setFormData(prev => ({
        ...prev,
        inviteCode: inviteCodeFromUrl
      }))
    } else {
      // 如果URL中没有邀请码，检查localStorage
      const inviteCodeFromStorage = localStorage.getItem('inviteCode')
      if (inviteCodeFromStorage) {
        setFormData(prev => ({
          ...prev,
          inviteCode: inviteCodeFromStorage
        }))
        // 保持邀请码在localStorage中，不清除
      }
    }
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_UP' && session) {
        router.push('/ai')
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // 验证邀请码
    if (name === 'inviteCode' && value.trim()) {
      try {
        const result = await validateCode(value.trim())
        setInviteCodeValid(result?.isValid || false)
      } catch (error) {
        setInviteCodeValid(false)
      }
    } else if (name === 'inviteCode' && !value.trim()) {
      setInviteCodeValid(null)
    }
    
    // Clear error and success when user starts typing
    if (error) setError('')
    if (success) setSuccess('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // Validate form
      if (!formData.username.trim()) {
        throw new Error('Username is required')
      }
      if (!formData.email.trim()) {
        throw new Error('Email is required')
      }
      if (!formData.password.trim()) {
        throw new Error('Password is required')
      }
      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters')
      }

      // 使用后端API注册，支持邀请码
      const registerData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        fullName: formData.username,
        ...(formData.inviteCode && { inviteCode: formData.inviteCode })
      }

      const result = await apiService.registerWithInvite(registerData)
      
      if (result.success) {
        setSuccess('Registration successful! Please check your email and click the confirmation link to complete registration.')
      } else {
        throw new Error(result.message || 'Registration failed')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-purple-900/20 to-cyan-900/20">
        <div className="absolute top-20 left-10 w-20 h-20 bg-cyan-500/20 rounded-full animate-float"></div>
        <div
          className="absolute top-40 right-20 w-16 h-16 bg-purple-500/20 rounded-full animate-float"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute bottom-40 left-20 w-12 h-12 bg-yellow-500/20 rounded-full animate-float"
          style={{ animationDelay: "4s" }}
        ></div>
      </div>

      <div className="relative z-10 max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center space-x-2 mb-8">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-black" />
            </div>
            <span className="text-2xl font-bold neon-text">PVPAI</span>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
          <p className="text-gray-400">Join us to start your trading journey</p>
        </div>

        <Card className="bg-gray-900/50 border-gray-800 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-xl text-center text-white">Register New Account</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="text-red-400 text-sm text-center p-3 bg-red-500/10 border border-red-500/20 rounded-md">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="text-green-400 text-sm text-center p-3 bg-green-500/10 border border-green-500/20 rounded-md">
                  {success}
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-300 text-sm font-medium">
                  Username
                </Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Your username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-cyan-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300 text-sm font-medium">
                  Email address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Your email address"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-cyan-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300 text-sm font-medium">
                  Create a Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-cyan-500 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="inviteCode" className="text-gray-300 text-sm font-medium">
                  Invite Code (Optional)
                </Label>
                <div className="relative">
                  <Input
                    disabled={true}
                    id="inviteCode"
                    name="inviteCode"
                    type="text"
                    // placeholder="Enter invite code if you have one"
                    value={formData.inviteCode}
                    onChange={handleInputChange}
                    className={`bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-cyan-500 focus:ring-cyan-500 pr-10 ${
                      inviteCodeValid === true ? 'border-green-500' : 
                      inviteCodeValid === false ? 'border-red-500' : ''
                    }`}
                  />
                  {inviteCodeValid === true && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-400">
                      ✓
                    </div>
                  )}
                  {inviteCodeValid === false && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-400">
                      ✗
                    </div>
                  )}
                </div>
                {inviteCodeValid === true && (
                  <p className="text-green-400 text-xs">Valid invite code</p>
                )}
                {inviteCodeValid === false && (
                  <p className="text-red-400 text-xs">Invalid invite code</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-black font-semibold py-2 px-4 rounded-md transition-all duration-200"
              >
                {loading ? 'Creating Account...' : 'Sign up'}
              </Button>

              <div className="text-center">
                <Link href="/auth/login" className="text-cyan-400 hover:text-cyan-300 text-sm">
                  Already have an account? Sign in
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
