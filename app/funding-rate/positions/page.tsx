'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, TrendingUp, TrendingDown, DollarSign, Clock, AlertTriangle } from 'lucide-react'
import { apiService } from '@/lib/api'
import { toast } from '@/hooks/use-toast'

interface LeveragePosition {
  id: string
  userId: string
  symbol: string
  side: 'LONG' | 'SHORT'
  quantity: number
  entryPrice: number
  currentPrice: number
  margin: number
  notionalValue: number
  pnl: number
  pnlPercentage: number
  leverage: number
  status: 'OPEN' | 'CLOSED' | 'LIQUIDATED'
  createdAt: string
  updatedAt: string
  // 资金费率相关字段
  lastFundingTime?: string
  nextFundingTime?: string
  totalFundingPaid?: number
  fundingRateStatus?: 'ACTIVE' | 'PAUSED' | 'LIQUIDATED'
}

interface PositionStats {
  totalFundingPaid: number
  fundingCount: number
  averageFundingRate: number
  nextFundingAmount: number
  nextFundingTime: string
}

interface FundingRecord {
  id: string
  positionId: string
  rate: number
  notionalValue: number
  feeAmount: number
  status: 'SUCCESS' | 'FAILED' | 'INSUFFICIENT_MARGIN'
  createdAt: string
}

export default function FundingRatePositionsPage() {
  const [positions, setPositions] = useState<LeveragePosition[]>([])
  const [selectedPosition, setSelectedPosition] = useState<LeveragePosition | null>(null)
  const [positionStats, setPositionStats] = useState<PositionStats | null>(null)
  const [fundingHistory, setFundingHistory] = useState<FundingRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [statsLoading, setStatsLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)

  useEffect(() => {
    loadPositions()
  }, [])

  useEffect(() => {
    if (selectedPosition) {
      loadPositionStats(selectedPosition.id)
      loadPositionFundingHistory(selectedPosition.id)
    }
  }, [selectedPosition])

  const loadPositions = async () => {
    setLoading(true)
    try {
      const response = await apiService.getLeveragePositions()
      if (response.success && response.data) {
        setPositions(response.data)
        if (response.data.length > 0 && !selectedPosition) {
          setSelectedPosition(response.data[0])
        }
      } else {
        throw new Error(response.error || '获取持仓失败')
      }
    } catch (error) {
      console.error('加载持仓失败:', error)
      toast({
        title: '加载失败',
        description: '无法加载杠杆持仓数据',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const loadPositionStats = async (positionId: string) => {
    setStatsLoading(true)
    try {
      const response = await apiService.getFundingRatePositionStats(positionId)
      if (response.success && response.data) {
        setPositionStats(response.data)
      }
    } catch (error) {
      console.error('加载持仓统计失败:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  const loadPositionFundingHistory = async (positionId: string) => {
    setHistoryLoading(true)
    try {
      const response = await apiService.getFundingRateHistory({
        positionId,
        limit: 20
      })
      if (response.success && response.data) {
        setFundingHistory(response.data.data)
      }
    } catch (error) {
      console.error('加载资金费率历史失败:', error)
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleClosePosition = async (positionId: string) => {
    try {
      const response = await apiService.closeLeveragePosition(positionId)
      if (response.success) {
        toast({
          title: '平仓成功',
          description: '持仓已成功平仓'
        })
        await loadPositions()
      } else {
        throw new Error(response.error || '平仓失败')
      }
    } catch (error) {
      toast({
        title: '平仓失败',
        description: error instanceof Error ? error.message : '平仓操作失败',
        variant: 'destructive'
      })
    }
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

  const getPositionStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Badge variant="default" className="bg-green-100 text-green-800">持仓中</Badge>
      case 'CLOSED':
        return <Badge variant="secondary">已平仓</Badge>
      case 'LIQUIDATED':
        return <Badge variant="destructive">已强平</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getFundingStatusBadge = (status?: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">活跃</Badge>
      case 'PAUSED':
        return <Badge variant="secondary">暂停</Badge>
      case 'LIQUIDATED':
        return <Badge variant="destructive">已强平</Badge>
      default:
        return <Badge variant="outline">未知</Badge>
    }
  }

  const getRecordStatusBadge = (status: string) => {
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
      <div>
        <h1 className="text-3xl font-bold">持仓费率详情</h1>
        <p className="text-muted-foreground">查看杠杆持仓的资金费率计算和扣费记录</p>
      </div>

      {positions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">暂无杠杆持仓</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 持仓列表 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>持仓列表</CardTitle>
                <CardDescription>选择持仓查看详细信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {positions.map((position) => (
                  <div
                    key={position.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedPosition?.id === position.id
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedPosition(position)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{position.symbol}</span>
                        <Badge variant={position.side === 'LONG' ? 'default' : 'secondary'}>
                          {position.side}
                        </Badge>
                      </div>
                      {getPositionStatusBadge(position.status)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <div>杠杆: {position.leverage}x</div>
                      <div>名义价值: {formatCurrency(position.notionalValue)}</div>
                      <div className={position.pnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                        盈亏: {formatCurrency(position.pnl)} ({position.pnlPercentage.toFixed(2)}%)
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* 持仓详情 */}
          <div className="lg:col-span-2">
            {selectedPosition && (
              <div className="space-y-6">
                {/* 持仓基本信息 */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {selectedPosition.side === 'LONG' ? (
                        <TrendingUp className="h-5 w-5 text-green-600" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-red-600" />
                      )}
                      {selectedPosition.symbol} - {selectedPosition.side}
                    </CardTitle>
                    <CardDescription>
                      持仓ID: {selectedPosition.id}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">数量</div>
                        <div className="font-medium">{selectedPosition.quantity}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">入场价格</div>
                        <div className="font-medium">{formatCurrency(selectedPosition.entryPrice)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">当前价格</div>
                        <div className="font-medium">{formatCurrency(selectedPosition.currentPrice)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">杠杆倍数</div>
                        <div className="font-medium">{selectedPosition.leverage}x</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">保证金</div>
                        <div className="font-medium">{formatCurrency(selectedPosition.margin)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">名义价值</div>
                        <div className="font-medium">{formatCurrency(selectedPosition.notionalValue)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">未实现盈亏</div>
                        <div className={`font-medium ${selectedPosition.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(selectedPosition.pnl)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">盈亏比例</div>
                        <div className={`font-medium ${selectedPosition.pnlPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedPosition.pnlPercentage.toFixed(2)}%
                        </div>
                      </div>
                    </div>

                    {/* 资金费率状态 */}
                    <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">资金费率状态</span>
                        {getFundingStatusBadge(selectedPosition.fundingRateStatus)}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        {selectedPosition.lastFundingTime && (
                          <div>
                            <div className="text-muted-foreground">上次扣费</div>
                            <div>{formatDateTime(selectedPosition.lastFundingTime)}</div>
                          </div>
                        )}
                        {selectedPosition.nextFundingTime && (
                          <div>
                            <div className="text-muted-foreground">下次扣费</div>
                            <div>{formatDateTime(selectedPosition.nextFundingTime)}</div>
                          </div>
                        )}
                        {selectedPosition.totalFundingPaid !== undefined && (
                          <div>
                            <div className="text-muted-foreground">累计扣费</div>
                            <div className="text-red-600">{formatCurrency(selectedPosition.totalFundingPaid)}</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {selectedPosition.status === 'OPEN' && (
                      <div className="mt-4">
                        <Button
                          variant="destructive"
                          onClick={() => handleClosePosition(selectedPosition.id)}
                        >
                          平仓
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Tabs defaultValue="stats" className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="stats" className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      费率统计
                    </TabsTrigger>
                    <TabsTrigger value="history" className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      扣费记录
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="stats">
                    <Card>
                      <CardHeader>
                        <CardTitle>资金费率统计</CardTitle>
                        <CardDescription>
                          该持仓的资金费率统计信息
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {statsLoading ? (
                          <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin" />
                          </div>
                        ) : positionStats ? (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="text-center p-4 bg-red-50 rounded-lg">
                                <div className="text-2xl font-bold text-red-600">
                                  {formatCurrency(positionStats.totalFundingPaid)}
                                </div>
                                <div className="text-sm text-muted-foreground">累计支付费用</div>
                              </div>
                              <div className="text-center p-4 bg-blue-50 rounded-lg">
                                <div className="text-2xl font-bold text-blue-600">
                                  {positionStats.fundingCount}
                                </div>
                                <div className="text-sm text-muted-foreground">扣费次数</div>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <div className="text-sm text-muted-foreground">平均费率</div>
                                <div className="font-medium">
                                  {(positionStats.averageFundingRate * 100).toFixed(4)}%
                                </div>
                              </div>
                              <div>
                                <div className="text-sm text-muted-foreground">下次扣费金额</div>
                                <div className="font-medium text-red-600">
                                  {formatCurrency(positionStats.nextFundingAmount)}
                                </div>
                              </div>
                            </div>
                            {positionStats.nextFundingTime && (
                              <Alert>
                                <Clock className="h-4 w-4" />
                                <AlertDescription>
                                  下次资金费率扣费时间: {formatDateTime(positionStats.nextFundingTime)}
                                </AlertDescription>
                              </Alert>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            暂无统计数据
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="history">
                    <Card>
                      <CardHeader>
                        <CardTitle>扣费记录</CardTitle>
                        <CardDescription>
                          该持仓的资金费率扣费历史记录
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {historyLoading ? (
                          <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin" />
                          </div>
                        ) : fundingHistory.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">
                            暂无扣费记录
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {fundingHistory.map((record) => (
                              <div key={record.id} className="border rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm text-muted-foreground">
                                    {formatDateTime(record.createdAt)}
                                  </span>
                                  {getRecordStatusBadge(record.status)}
                                </div>
                                <div className="grid grid-cols-3 gap-4 text-sm">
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
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}