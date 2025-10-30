"use client"

import { useState, useEffect, useCallback } from 'react'
import { apiService } from '@/lib/api'
import type {
  UserInfoResponse,
  InviteRecordResponse,
  CommissionRecordResponse,
  CommissionSummaryResponse,
  InviteStatisticsResponse,
  InviteValidationResponse,
  ApiResponse
} from '@/lib/api'
import { toast } from 'sonner'

export function useInviteCode() {
  const [inviteCode, setInviteCode] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateCode = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await apiService.generateInviteCode()
      if (response.success && response.data) {
        setInviteCode(response.data.inviteCode)
        toast.success('邀请码生成成功')
      } else {
        setError(response.error || '生成邀请码失败')
        toast.error(response.error || '生成邀请码失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成邀请码失败'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const validateCode = useCallback(async (code: string): Promise<InviteValidationResponse | null> => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await apiService.validateInviteCode(code)
      if (response.success && response.data) {
        return response.data
      } else {
        setError(response.error || '验证邀请码失败')
        return null
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '验证邀请码失败'
      setError(errorMessage)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    inviteCode,
    isLoading,
    error,
    generateCode,
    validateCode,
  }
}

export function useUserInfo() {
  const [userInfo, setUserInfo] = useState<UserInfoResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchUserInfo = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await apiService.getUserInfo()
      console.log(response);
      
      // 检查是否是包装的响应格式
      if (response.success && response.data) {
        setUserInfo(response.data)
      } 
      // 检查是否是直接的用户信息响应格式
      else if ((response as any).id && (response as any).userId && (response as any).inviteCode) {
        setUserInfo(response as unknown as UserInfoResponse)
      } 
      else {
        setError((response as any).error || '获取用户信息失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取用户信息失败'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUserInfo()
  }, [fetchUserInfo])

  return {
    userInfo,
    isLoading,
    error,
    refetch: fetchUserInfo,
  }
}

export function useInviteRecords(params?: {
  page?: number
  limit?: number
  status?: 'PENDING' | 'COMPLETED' | 'CANCELLED'
}) {
  const [records, setRecords] = useState<InviteRecordResponse[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(params?.page || 1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRecords = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await apiService.getInviteRecords({
        ...params,
        page,
      })
      if (response.success && response.data) {
        setRecords(response.data.data)
        setTotal(response.data.total)
      } else {
        setError(response.error || '获取邀请记录失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取邀请记录失败'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [params, page])

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  return {
    records,
    total,
    page,
    isLoading,
    error,
    setPage,
    refetch: fetchRecords,
  }
}

export function useCommissionRecords(params?: {
  page?: number
  limit?: number
  status?: 'PENDING' | 'COMPLETED' | 'CANCELLED'
  commissionType?: 'TRADING_FEE' | 'DEPOSIT_BONUS' | 'REFERRAL_BONUS'
}) {
  const [records, setRecords] = useState<CommissionRecordResponse[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(params?.page || 1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRecords = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await apiService.getCommissionRecords({
        ...params,
        page,
      })
      if (response.success && response.data) {
        setRecords(response.data.data)
        setTotal(response.data.total)
      } else {
        // setError(response.error || '获取佣金记录失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取佣金记录失败'
      // setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [params, page])

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  return {
    records,
    total,
    page,
    isLoading,
    error,
    setPage,
    refetch: fetchRecords,
  }
}

export function useCommissionSummary() {
  const [summary, setSummary] = useState<CommissionSummaryResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSummary = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      console.log('🔍 Fetching commission summary...')
      const response: any = await apiService.getCommissionSummary()
      console.log('📊 Commission summary API response:', response)
      
      if (response) {
        console.log('✅ Setting commission summary data:', response)
        setSummary(response)
      } else {
        console.log('❌ Commission summary API failed:')
        // setError(response.error || '获取佣金汇总失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取佣金汇总失败'
      console.log('💥 Commission summary error:', errorMessage)
      // setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSummary()
  }, [fetchSummary])

  console.log('🎯 useCommissionSummary current state:', { summary, isLoading, error })

  return {
    summary,
    isLoading,
    error,
    refetch: fetchSummary,
  }
}

export function useInviteStatistics() {
  const [statistics, setStatistics] = useState<InviteStatisticsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStatistics = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await apiService.getInviteStatistics()
      if (response.success && response.data) {
        setStatistics(response.data)
      } else {
        // setError(response.error || '获取邀请统计失败')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取邀请统计失败'
      // setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatistics()
  }, [fetchStatistics])

  return {
    statistics,
    isLoading,
    error,
    refetch: fetchStatistics,
  }
}

export function useInviteSystem() {
  const userInfo = useUserInfo()
  const commissionSummary = useCommissionSummary()
  const inviteStatistics = useInviteStatistics()
  const inviteCode = useInviteCode()

  console.log('🔄 useInviteSystem - Raw hook data:', {
    userInfo: userInfo.userInfo,
    commissionSummary: commissionSummary.summary,
    inviteStatistics: inviteStatistics.statistics,
    inviteCode: inviteCode.inviteCode
  })

  const copyInviteLink = useCallback((code: string) => {
    const inviteUrl = `${window.location.origin}/?code=${code}`
    navigator.clipboard.writeText(inviteUrl)
    toast.success('邀请链接已复制到剪贴板')
  }, [])

  const copyInviteCode = useCallback((code: string) => {
    navigator.clipboard.writeText(code)
    toast.success('邀请码已复制到剪贴板')
  }, [])

  const shareToTelegram = useCallback((code: string) => {
    const inviteUrl = `https://trade.pvpai.ai/?code=${code}`
    const text = `🚀 Trade global assets with AI Agents — anytime, anywhere. Join me on PVPAI and get started today!`
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`
    window.open(telegramUrl, '_blank')
  }, [])

  const shareToX = useCallback((code: string) => {
    const inviteUrl = `${window.location.origin}/?code=${code}`
    const text = `🚀 Trade global assets with AI Agents — anytime, anywhere. Join me on PVPAI and get started today:`
    const xUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`
    window.open(xUrl, '_blank')
  }, [])

  const result = {
    userInfo: userInfo.userInfo,
    commissionSummary: commissionSummary.summary,
    inviteStatistics: inviteStatistics.statistics,
    inviteCode: inviteCode.inviteCode || userInfo.userInfo?.inviteCode || '',
    isLoading: userInfo.isLoading || commissionSummary.isLoading || inviteStatistics.isLoading,
    error: userInfo.error || commissionSummary.error || inviteStatistics.error,
    generateInviteCode: inviteCode.generateCode,
    validateInviteCode: inviteCode.validateCode,
    copyInviteLink,
    copyInviteCode,
    shareToTelegram,
    shareToX,
    refetch: () => {
      userInfo.refetch()
      commissionSummary.refetch()
      inviteStatistics.refetch()
    },
  }

  console.log('🎯 useInviteSystem - Final result:', result)
  console.log('📊 Commission Summary totalReferrals:', result.commissionSummary?.totalReferrals)

  return result
}