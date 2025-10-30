'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Loader2, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  BarChart3,
  RefreshCw,
  Download
} from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from '@/hooks/use-toast'

interface TaskLog {
  id: string
  taskType: 'HOURLY_FUNDING_RATE'
  status: 'RUNNING' | 'SUCCESS' | 'FAILED'
  startTime: string
  endTime?: string
  totalPositions: number
  successCount: number
  failedCount: number
  errorMessage?: string
  executionTime?: number
  createdAt: string
}

interface TaskStatus {
  isRunning: boolean
  lastRunTime: string | null
  nextRunTime: string | null
  totalProcessed: number
  successCount: number
  failedCount: number
}

interface SystemReport {
  totalPositions: number
  activePositions: number
  totalFundingCollected: number
  averageFundingRate: number
  successRate: number
  lastHourStats: {
    processed: number
    success: number
    failed: number
    totalAmount: number
  }
  todayStats: {
    processed: number
    success: number
    failed: number
    totalAmount: number
  }
}

export default function FundingRateMonitorPage() {
  const [taskStatus, setTaskStatus] = useState<TaskStatus | null>(null)
  const [taskLogs, setTaskLogs] = useState<TaskLog[]>([])
  const [systemReport, setSystemReport] = useState<SystemReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [triggering, setTriggering] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    loadData()
    // 设置定时刷新
    const interval = setInterval(loadData, 30000) // 每30秒刷新一次
    return () => clearInterval(interval)
  }, [])

  const loadData = async () => {
    if (!loading) setRefreshing(true)
    try {
      await Promise.all([
        loadTaskStatus(),
        loadTaskLogs(),
        loadSystemReport()
      ])
    } catch (error) {
      console.error('加载监控数据失败:', error)
      toast({
        title: '加载失败',
        description: '无法加载系统监控数据',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const loadTaskStatus = async () => {
    const response = await apiService.getFundingRateTaskStatus()
    if (response.success && response.data) {
      setTaskStatus(response.data)
    }
  }

  const loadTaskLogs = async (page = 1) => {
    const response = await apiService.getFundingRateTaskLogs({
      page,
      limit: 10
    })
    if (response.success && response.data) {
      setTaskLogs(response.data.data)
      setCurrentPage(response.data.page)
      setTotalPages(Math.ceil(response.data.total / 10))
    }
  }

  const loadSystemReport = async () => {
    const response = await apiService.getFundingRateReport()
    if (response.success && response.data) {
      setSystemReport(response.data)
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
        await loadData()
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

  const handleDownloadReport = async () => {
    try {
      const response = await apiService.getFundingRateReport({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30天前
        endDate: new Date().toISOString()
      })
      
      if (response.success && response.data) {
        // 创建CSV内容
        const csvContent = generateCSVReport(response.data)
        
        // 下载文件
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', `funding-rate-report-${new Date().toISOString().split('T')[0]}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        toast({
          title: '报告下载成功',
          description: '资金费率报告已下载到本地'
        })
      }
    } catch (error) {
      toast({
        title: '下载失败',
        description: '无法下载系统报告',
        variant: 'destructive'
      })
    }
  }

  const generateCSVReport = (data: any) => {
    // 简单的CSV生成逻辑
    const headers = ['日期', '处理数量', '成功数量', '失败数量', '总金额', '成功率']
    const rows = [headers.join(',')]
    
    // 这里应该根据实际的报告数据结构来生成CSV内容
    rows.push(`${new Date().toISOString().split('T')[0]},${data.todayStats.processed},${data.todayStats.success},${data.todayStats.failed},${data.todayStats.totalAmount},${data.successRate}%`)
    
    return rows.join('\n')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}秒`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}分${seconds % 60}秒`
    return `${Math.floor(seconds / 3600)}小时${Math.floor((seconds % 3600) / 60)}分`
  }

  const getTaskStatusBadge = (status: string) => {
    switch (status) {
      case 'RUNNING':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">运行中</Badge>
      case 'SUCCESS':
        return <Badge variant="default" className="bg-green-100 text-green-800">成功</Badge>
      case 'FAILED':
        return <Badge variant="destructive">失败</Badge>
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
          <h1 className="text-3xl font-bold">系统监控</h1>
          <p className="text-muted-foreground">监控资金费率系统运行状态和任务执行情况</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={loadData} 
            disabled={refreshing}
          >
            {refreshing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                刷新中...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                刷新
              </>
            )}
          </Button>
          <Button 
            onClick={handleTriggerTask} 
            disabled={triggering}
          >
            {triggering ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                触发中...
              </>
            ) : (
              '手动触发任务'
            )}
          </Button>
        </div>
      </div>

      {/* 系统状态概览 */}
      {taskStatus && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">任务状态</p>
                  <div className="flex items-center gap-2 mt-1">
                    {taskStatus.isRunning ? (
                      <>
                        <Activity className="h-4 w-4 text-blue-600" />
                        <span className="text-blue-600 font-medium">运行中</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-green-600 font-medium">空闲</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">总处理数</p>
                  <p className="text-2xl font-bold">{taskStatus.totalProcessed}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">成功率</p>
                  <p className="text-2xl font-bold text-green-600">
                    {taskStatus.totalProcessed > 0 
                      ? ((taskStatus.successCount / taskStatus.totalProcessed) * 100).toFixed(1)
                      : 0}%
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">失败数</p>
                  <p className="text-2xl font-bold text-red-600">{taskStatus.failedCount}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 系统报告 */}
      {systemReport && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              系统统计报告
            </CardTitle>
            <CardDescription>
              系统整体运行统计和性能指标
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{systemReport.totalPositions}</div>
                <div className="text-sm text-muted-foreground">总持仓数</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{systemReport.activePositions}</div>
                <div className="text-sm text-muted-foreground">活跃持仓</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {formatCurrency(systemReport.totalFundingCollected)}
                </div>
                <div className="text-sm text-muted-foreground">累计收取费用</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {(systemReport.averageFundingRate * 100).toFixed(3)}%
                </div>
                <div className="text-sm text-muted-foreground">平均费率</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">最近一小时统计</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">处理数量:</span>
                    <span>{systemReport.lastHourStats.processed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">成功数量:</span>
                    <span className="text-green-600">{systemReport.lastHourStats.success}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">失败数量:</span>
                    <span className="text-red-600">{systemReport.lastHourStats.failed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">收取金额:</span>
                    <span>{formatCurrency(systemReport.lastHourStats.totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">今日统计</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">处理数量:</span>
                    <span>{systemReport.todayStats.processed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">成功数量:</span>
                    <span className="text-green-600">{systemReport.todayStats.success}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">失败数量:</span>
                    <span className="text-red-600">{systemReport.todayStats.failed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">收取金额:</span>
                    <span>{formatCurrency(systemReport.todayStats.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <Button onClick={handleDownloadReport} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                下载详细报告
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="logs" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            任务日志
          </TabsTrigger>
        </TabsList>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>任务执行日志</CardTitle>
              <CardDescription>
                查看资金费率定时任务的执行历史和详细信息
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {taskLogs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    暂无任务日志
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {taskLogs.map((log) => (
                        <div key={log.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">任务 #{log.id.slice(-8)}</span>
                              {getTaskStatusBadge(log.status)}
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {formatDateTime(log.createdAt)}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3 text-sm">
                            <div>
                              <div className="text-muted-foreground">开始时间</div>
                              <div>{formatDateTime(log.startTime)}</div>
                            </div>
                            {log.endTime && (
                              <div>
                                <div className="text-muted-foreground">结束时间</div>
                                <div>{formatDateTime(log.endTime)}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-muted-foreground">处理数量</div>
                              <div>{log.totalPositions}</div>
                            </div>
                            {log.executionTime && (
                              <div>
                                <div className="text-muted-foreground">执行时长</div>
                                <div>{formatDuration(log.executionTime)}</div>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                            <div>
                              <div className="text-muted-foreground">成功数量</div>
                              <div className="text-green-600">{log.successCount}</div>
                            </div>
                            <div>
                              <div className="text-muted-foreground">失败数量</div>
                              <div className="text-red-600">{log.failedCount}</div>
                            </div>
                          </div>

                          {log.errorMessage && (
                            <Alert className="mt-3">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>
                                <strong>错误信息:</strong> {log.errorMessage}
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* 分页 */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadTaskLogs(currentPage - 1)}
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
                          onClick={() => loadTaskLogs(currentPage + 1)}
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