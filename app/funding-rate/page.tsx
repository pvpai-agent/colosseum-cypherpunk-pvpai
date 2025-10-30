'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Settings, History, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from '@/hooks/use-toast'

interface FundingRateConfig {
  id: string
  rate: number
  isEnabled: boolean
  description: string
  updatedAt: string
}

interface FundingRateRecord {
  id: string
  positionId: string
  userId: string
  rate: number
  notionalValue: number
  feeAmount: number
  status: 'SUCCESS' | 'FAILED' | 'INSUFFICIENT_MARGIN'
  createdAt: string
  position?: {
    symbol: string
    side: 'LONG' | 'SHORT'
    quantity: number
  }
}

interface TaskStatus {
  isRunning: boolean
  lastRunTime: string | null
  nextRunTime: string | null
  totalProcessed: number
  successCount: number
  failedCount: number
}

export default function FundingRatePage() {
  const [config, setConfig] = useState<FundingRateConfig | null>(null)
  const [history, setHistory] = useState<FundingRateRecord[]>([])
  const [taskStatus, setTaskStatus] = useState<TaskStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [triggering, setTriggering] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // 配置表单状态
  const [configForm, setConfigForm] = useState({
    rate: 0.002,
    isEnabled: true,
    description: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadConfig(),
        loadHistory(),
        loadTaskStatus()
      ])
    } catch (error) {
      console.error('加载数据失败:', error)
      toast({
        title: '加载失败',
        description: '无法加载资金费率数据',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const loadConfig = async () => {
    const response = await apiService.getFundingRateConfig()
    if (response.success && response.data) {
      setConfig(response.data)
      setConfigForm({
        rate: response.data.rate,
        isEnabled: response.data.isEnabled,
        description: response.data.description || ''
      })
    }
  }

  const loadHistory = async (page = 1) => {
    const response = await apiService.getFundingRateHistory({
      page,
      limit: 10
    })
    if (response.success && response.data) {
      setHistory(response.data.data)
      setCurrentPage(response.data.page)
      setTotalPages(Math.ceil(response.data.total / 10))
    }
  }

  const loadTaskStatus = async () => {
    const response = await apiService.getFundingRateTaskStatus()
    if (response.success && response.data) {
      setTaskStatus(response.data)
    }
  }

  const handleUpdateConfig = async () => {
    setUpdating(true)
    try {
      const response = await apiService.updateFundingRateConfig(configForm)
      if (response.success) {
        toast({
          title: '配置更新成功',
          description: '资金费率配置已更新'
        })
        await loadConfig()
      } else {
        throw new Error(response.error || '更新失败')
      }
    } catch (error) {
      toast({
        title: '更新失败',
        description: error instanceof Error ? error.message : '配置更新失败',
        variant: 'destructive'
      })
    } finally {
      setUpdating(false)
    }
  }

  const handleTriggerTask = async () => {
    setTriggering(true)
    try {
      const response = await apiService.triggerFundingRateTask()
      if (response.success) {
        toast({
          title: '任务触发成功',
          description: '资金费率扣费任务已手动触发'
        })
        await loadTaskStatus()
      } else {
        throw new Error(response.error || '触发失败')
      }
    } catch (error) {
      toast({
        title: '触发失败',
        description: error instanceof Error ? error.message : '任务触发失败',
        variant: 'destructive'
      })
    } finally {
      setTriggering(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 4
    }).format(amount)
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return <Badge variant="default" className="bg-green-100 text-green-800">成功</Badge>
      case 'FAILED':
        return <Badge variant="destructive">失败</Badge>
      case 'INSUFFICIENT_MARGIN':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">保证金不足</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">资金费率管理</h1>
          <p className="text-muted-foreground">管理杠杆交易资金费率配置和监控扣费记录</p>
        </div>
        <Button 
          onClick={handleTriggerTask} 
          disabled={triggering}
          variant="outline"
        >
          {triggering ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              触发中...
            </>
          ) : (
            '手动触发扣费'
          )}
        </Button>
      </div>

      {/* 任务状态概览 */}
      {taskStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              任务状态概览
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{taskStatus.totalProcessed}</div>
                <div className="text-sm text-muted-foreground">总处理数</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{taskStatus.successCount}</div>
                <div className="text-sm text-muted-foreground">成功数</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{taskStatus.failedCount}</div>
                <div className="text-sm text-muted-foreground">失败数</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2">
                  {taskStatus.isRunning ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      <span className="text-blue-600">运行中</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-green-600">空闲</span>
                    </>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">任务状态</div>
              </div>
            </div>
            {taskStatus.lastRunTime && (
              <div className="mt-4 text-sm text-muted-foreground">
                上次运行: {formatDateTime(taskStatus.lastRunTime)}
              </div>
            )}
            {taskStatus.nextRunTime && (
              <div className="text-sm text-muted-foreground">
                下次运行: {formatDateTime(taskStatus.nextRunTime)}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="config" className="space-y-4">
        <TabsList>
          <TabsTrigger value="config" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            费率配置
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            扣费记录
          </TabsTrigger>
        </TabsList>

        <TabsContent value="config">
          <Card>
            <CardHeader>
              <CardTitle>资金费率配置</CardTitle>
              <CardDescription>
                配置杠杆交易的资金费率参数，系统将按照设定的费率定时扣除资金费用
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rate">费率 (%)</Label>
                  <Input
                    id="rate"
                    type="number"
                    step="0.001"
                    value={configForm.rate}
                    onChange={(e) => setConfigForm(prev => ({
                      ...prev,
                      rate: parseFloat(e.target.value) || 0
                    }))}
                    placeholder="0.002"
                  />
                  <p className="text-sm text-muted-foreground">
                    当前设置: 每小时扣除名义价值的 {(configForm.rate * 100).toFixed(3)}%
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="enabled">启用状态</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="enabled"
                      checked={configForm.isEnabled}
                      onCheckedChange={(checked) => setConfigForm(prev => ({
                        ...prev,
                        isEnabled: checked
                      }))}
                    />
                    <Label htmlFor="enabled">
                      {configForm.isEnabled ? '已启用' : '已禁用'}
                    </Label>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">描述</Label>
                <Input
                  id="description"
                  value={configForm.description}
                  onChange={(e) => setConfigForm(prev => ({
                    ...prev,
                    description: e.target.value
                  }))}
                  placeholder="配置描述信息"
                />
              </div>
              
              {config && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    当前配置: 费率 {(config.rate * 100).toFixed(3)}%, 
                    状态 {config.isEnabled ? '启用' : '禁用'}, 
                    更新时间 {formatDateTime(config.updatedAt)}
                  </AlertDescription>
                </Alert>
              )}

              <Button 
                onClick={handleUpdateConfig} 
                disabled={updating}
                className="w-full md:w-auto"
              >
                {updating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    更新中...
                  </>
                ) : (
                  '更新配置'
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>扣费记录</CardTitle>
              <CardDescription>
                查看所有杠杆持仓的资金费率扣费历史记录
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {history.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    暂无扣费记录
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      {history.map((record) => (
                        <div key={record.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">
                                {record.position?.symbol || record.positionId}
                              </span>
                              {record.position && (
                                <Badge variant={record.position.side === 'LONG' ? 'default' : 'secondary'}>
                                  {record.position.side}
                                </Badge>
                              )}
                            </div>
                            {getStatusBadge(record.status)}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <div className="text-muted-foreground">费率</div>
                              <div>{(record.rate * 100).toFixed(3)}%</div>
                            </div>
                            <div>
                              <div className="text-muted-foreground">名义价值</div>
                              <div>{formatCurrency(record.notionalValue)}</div>
                            </div>
                            <div>
                              <div className="text-muted-foreground">扣费金额</div>
                              <div className="text-red-600">{formatCurrency(record.feeAmount)}</div>
                            </div>
                            <div>
                              <div className="text-muted-foreground">扣费时间</div>
                              <div>{formatDateTime(record.createdAt)}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 分页 */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadHistory(currentPage - 1)}
                          disabled={currentPage <= 1}
                        >
                          上一页
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          第 {currentPage} 页，共 {totalPages} 页
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadHistory(currentPage + 1)}
                          disabled={currentPage >= totalPages}
                        >
                          下一页
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}