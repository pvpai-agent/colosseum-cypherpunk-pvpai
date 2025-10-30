"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { supabase } from "../lib/supabase"
import { signIn, signUp, signOut, getCurrentUser } from "../lib/auth"
import type { AuthUser, User as DBUser } from "../lib/supabase"

interface User {
  id: string
  username: string
  email?: string
  avatar?: string
  telegramId?: string
  fullName?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ error?: string }>
  loginWithTelegram: (telegramData: any) => Promise<void>
  register: (username: string, email: string, password: string, fullName?: string) => Promise<{ error?: string }>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoading(true)
        
        // 首先检查localStorage中的token，如果没有token说明用户已登出
        const token = localStorage.getItem('token')
        const cachedUser = localStorage.getItem('user')
        
        if (!token) {
          // 没有token，确保用户状态为null
          localStorage.removeItem('user')
          setUser(null)
          return
        }
        
        // 检查Supabase的认证状态
        const { data: { session } } = await supabase.auth.getSession()
        
        if (session?.user) {
          // Supabase用户已登录，转换用户数据格式
          const userState = {
            id: session.user.id,
            username: session.user.user_metadata?.username || session.user.email?.split('@')[0] || '',
            email: session.user.email,
            fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
            avatar: session.user.user_metadata?.avatar_url || "/placeholder.svg?height=40&width=40"
          }
          setUser(userState)
          // 缓存用户数据和token到localStorage
          localStorage.setItem('user', JSON.stringify(userState))
          localStorage.setItem('token', session.access_token)
          return
        }
        
        // 如果Supabase没有会话，但有token，继续处理
        if (token) {
          // 检查是否是Telegram登录的模拟token
          if (token.startsWith('telegram_mock_token_')) {
            // Telegram登录，从localStorage读取用户数据
            if (cachedUser) {
              try {
                const parsedUser = JSON.parse(cachedUser)
                setUser(parsedUser)
              } catch (error) {
                console.error('解析Telegram用户数据失败:', error)
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                setUser(null)
              }
            } else {
              // 没有用户数据，清除token
              localStorage.removeItem('token')
              setUser(null)
            }
          } else {
            // 普通登录，首先尝试使用缓存的用户数据
            if (cachedUser) {
              try {
                const parsedUser = JSON.parse(cachedUser)
                // 立即设置用户状态，提供良好的用户体验
                setUser(parsedUser)
              } catch (error) {
                console.error('解析缓存用户数据失败:', error)
              }
            }
            
            // 然后在后台验证token（不影响当前用户状态）
            getCurrentUser()
              .then(currentUser => {
                if (currentUser) {
                  const userState = {
                    id: currentUser.id,
                    username: currentUser.username || '',
                    email: currentUser.email,
                    fullName: currentUser.fullName || undefined,
                    avatar: currentUser.avatarUrl || "/placeholder.svg?height=40&width=40"
                  }
                  setUser(userState)
                  // 更新缓存的用户数据
                  localStorage.setItem('user', JSON.stringify(userState))
                } else {
                  // token明确无效（401错误），清除数据
                  console.log('Token无效，清除认证数据')
                  localStorage.removeItem('token')
                  localStorage.removeItem('user')
                  setUser(null)
                }
              })
              .catch(error => {
                if (error instanceof Error) {
                  if (error.message === 'NETWORK_ERROR') {
                    // 网络错误，保持当前登录状态
                    console.warn('网络错误，保留当前登录状态')
                  } else {
                    // 其他验证错误，也保持当前状态，避免误判
                    console.warn('验证时发生未知错误，保留当前登录状态:', error.message)
                  }
                }
                // 所有catch情况都不清除用户数据
              })
          }
        } else {
          // 没有token，清除所有数据
          localStorage.removeItem('user')
          setUser(null)
        }
      } catch (error) {
        console.error('检查认证状态失败:', error)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()

    // 监听Supabase认证状态变化
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Supabase auth state changed:', event, session?.user?.email)
        
        if (event === 'SIGNED_IN' && session?.user) {
          // 用户登录成功，转换用户数据格式
          const userState = {
            id: session.user.id,
            username: session.user.user_metadata?.username || session.user.email?.split('@')[0] || '',
            email: session.user.email,
            fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
            avatar: session.user.user_metadata?.avatar_url || "/placeholder.svg?height=40&width=40"
          }
          setUser(userState)
          // 缓存用户数据和token到localStorage
          localStorage.setItem('user', JSON.stringify(userState))
          localStorage.setItem('token', session.access_token)
          setIsLoading(false)
        } else if (event === 'SIGNED_OUT') {
          // 用户登出
          setUser(null)
          localStorage.removeItem('user')
          localStorage.removeItem('token')
          setIsLoading(false)
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          // Token刷新，更新localStorage中的token
          localStorage.setItem('token', session.access_token)
        }
      }
    )

    // 监听localStorage变化，实现跨标签页认证状态同步
    const handleStorageChange = async (e: StorageEvent) => {
      if (e.key === 'token') {
        if (e.newValue) {
          // 有新的token，重新验证用户
          try {
            const currentUser = await getCurrentUser()
            if (currentUser) {
              setUser({
                id: currentUser.id,
                username: currentUser.username || '',
                email: currentUser.email,
                fullName: currentUser.fullName || undefined,
                avatar: currentUser.avatarUrl || "/placeholder.svg?height=40&width=40"
              })
            }
          } catch (error) {
            console.error('处理跨标签页登录状态变化失败:', error)
          }
        } else {
          // token被删除，用户登出
          setUser(null)
        }
      }
    }

    // 添加storage事件监听
    window.addEventListener('storage', handleStorageChange)

    return () => {
      // 清理事件监听
      window.removeEventListener('storage', handleStorageChange)
      // 取消Supabase认证状态订阅
      subscription.unsubscribe()
    }
  }, [])

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    setIsLoading(true)
    try {
      const { user: authUser, error } = await signIn({ email, password })
      
      if (error) {
        return { error: error.message || '登录失败' }
      }

      if (authUser) {
        // 使用signIn返回的用户信息
        const userState = {
          id: authUser.id,
          username: authUser.username || '',
          email: authUser.email,
          fullName: authUser.fullName || undefined,
          avatar: authUser.avatarUrl || "/placeholder.svg?height=40&width=40"
        }
        setUser(userState)
        // 缓存用户数据到localStorage
        localStorage.setItem('user', JSON.stringify(userState))
      }

      return {}
    } catch (error) {
      return { error: '登录过程中发生错误' }
    } finally {
      setIsLoading(false)
    }
  }

  const loginWithTelegram = async (telegramData: any) => {
    setIsLoading(true)
    try {
      // 模拟Telegram登录API调用
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const userData = {
        id: telegramData.id.toString(),
        username: telegramData.username || telegramData.first_name,
        telegramId: telegramData.id.toString(),
        avatar: telegramData.photo_url || "/placeholder.svg?height=40&width=40",
      }

      setUser(userData)
      // 保存用户数据到localStorage
      localStorage.setItem("user", JSON.stringify(userData))
      // 重要：保存一个模拟token到localStorage，这样AuthContext的检查逻辑才能正确识别用户已登录
      localStorage.setItem("token", `telegram_mock_token_${telegramData.id}_${Date.now()}`)
    } catch (error) {
      throw new Error("Telegram login failed")
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (username: string, email: string, password: string, fullName?: string): Promise<{ error?: string }> => {
    setIsLoading(true)
    try {
      const { user: authUser, error } = await signUp({ 
        email, 
        password, 
        username, 
        fullName 
      })
      
      if (error) {
        return { error: error.message || '注册失败' }
      }

      if (authUser) {
        // 直接使用signUp返回的用户信息，不再调用getUserProfile
        // 这样可以避免调用users接口导致的错误
        const userState = {
          id: authUser.id,
          username: (authUser as any).user_metadata?.username || username,
          email: authUser.email || '',
          fullName: (authUser as any).user_metadata?.full_name || fullName,
          avatar: (authUser as any).user_metadata?.avatar_url || "/placeholder.svg?height=40&width=40"
        }
        setUser(userState)
        // 缓存用户数据到localStorage
        localStorage.setItem('user', JSON.stringify(userState))
      }

      return {}
    } catch (error) {
      return { error: '注册过程中发生错误' }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      // 调用Supabase登出，这会触发SIGNED_OUT事件
      await supabase.auth.signOut({scope: 'local'})
      // 调用自定义的signOut函数
      await signOut()
      // 清除所有缓存的用户数据
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      setUser(null)
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        loginWithTelegram,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
