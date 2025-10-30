"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

export interface LeverageTradingPreviewProps {
  // 交易标的信息
  symbol: string
  symbolCode: string
  symbolName: string
  
  // 交易参数
  direction: 'long' | 'short' // 做多/做空
  entryPrice: number
  entryPriceType: 'market' | 'limit'
  leverage: number // 杠杆倍数
  investment: number // 投资金额
  currency: string // 货币单位
  
  // 止盈止损
  takeProfitPercent: number
  stopLossPercent: number
  
  // 其他信息
  holdingPeriod: string
  tradingFee: number
  fundingRate: number
  isFreeTrading?: boolean
  
  // 语言设置
  language?: 'en' | 'zh'
  
  // 回调函数
  onConfirm?: () => void
  onCancel?: () => void
  
  // 样式
  className?: string
}

export function LeverageTradingPreview({
  symbol,
  symbolCode,
  symbolName,
  direction,
  entryPrice,
  entryPriceType,
  leverage,
  investment,
  currency = 'USDT',
  takeProfitPercent,
  stopLossPercent,
  holdingPeriod,
  tradingFee,
  fundingRate,
  isFreeTrading = false,
  language = 'zh',
  onConfirm,
  onCancel,
  className
}: LeverageTradingPreviewProps) {
  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString()} ${currency}`
  }

  const formatPercent = (percent: number) => {
    const sign = percent > 0 ? '+' : ''
    return `${sign}${percent}%`
  }

  const formatHoldingPeriod = (period: string) => {
    if (period === '10个交易日' && language === 'en') {
      return '10 Trading Days'
    }
    return period
  }

  // 国际化文本
  const texts = {
    zh: {
      title: '杠杆交易预览',
      underlying: '标的',
      direction: '方向',
      long: '做多',
      short: '做空',
      entryPrice: '开仓价格',
      marketPrice: '市价',
      limitPrice: '限价',
      suggestedLeverage: '建议杠杆',
      investment: '投入本金',
      takeProfit: '止盈',
      stopLoss: '止损',
      holdingPeriod: '持有周期',
      tradingFee: '手续费',
      freeTradingNote: '（限时免手续费）',
      fundingRate: '资金费率',
      confirmOrder: '确认订单'
    },
    en: {
      title: 'Leverage Trading Preview',
      underlying: 'Underlying',
      direction: 'Direction',
      long: 'Long',
      short: 'Short',
      entryPrice: 'Entry Price',
      marketPrice: 'Market',
      limitPrice: 'Limit',
      suggestedLeverage: 'Suggested Leverage',
      investment: 'Margin',
      takeProfit: 'Take Profit',
      stopLoss: 'Stop Loss',
      holdingPeriod: 'Holding Period',
      tradingFee: 'Trading Fee',
      freeTradingNote: '(Limited Time Free)',
      fundingRate: 'Funding Rate',
      confirmOrder: 'Confirm Order'
    }
  }

  const t = texts[language]

  return (
    <Card className={cn(
      "w-full max-w-md mx-auto bg-gray-50 border border-gray-200 shadow-[0_30px_60px_rgba(15,17,21,0.12)]",
      className
    )} style={{ width: '350px' }}>
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-gray-900 text-center">
          {t.title}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 交易标的 */}
        <div className="flex justify-between items-start">
          <span className="text-sm text-gray-600">{t.underlying}</span>
          <div className="text-right">
            <div className="font-medium text-gray-900">{symbolName}</div>
            <div className="text-xs text-gray-500">({symbolCode})</div>
          </div>
        </div>

        {/* 交易方向 */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">{t.direction}</span>
          <div className="flex items-center gap-1">
            {direction === 'long' ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span className="font-medium text-gray-900">
              {direction === 'long' ? t.long : t.short}
            </span>
          </div>
        </div>

        {/* 入场价格 */}
        <div className="flex justify-between items-start">
          <span className="text-sm text-gray-600">{t.entryPrice}</span>
          <div className="text-right">
            <div className="font-medium text-gray-900">
              {entryPriceType === 'market' ? t.marketPrice : t.limitPrice}
            </div>
            <div className="text-xs text-gray-500">
              {formatCurrency(entryPrice)}
            </div>
          </div>
        </div>

        {/* 杠杆作用 */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">{t.suggestedLeverage}</span>
          <span className="font-medium text-gray-900">{leverage}×</span>
        </div>

        {/* 投资 */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">{t.investment}</span>
          <span className="font-medium text-gray-900">
            {formatCurrency(investment)}
          </span>
        </div>

        {/* 分割线 */}
        <div className="border-t border-gray-200" />

        {/* 获利止损 */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t.takeProfit}</span>
            <span className="font-medium text-green-600">
              {formatPercent(takeProfitPercent)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t.stopLoss}</span>
            <span className="font-medium text-red-600">
              {formatPercent(stopLossPercent)}
            </span>
          </div>
        </div>

        {/* 分割线 */}
        <div className="border-t border-gray-200" />

        {/* 详细信息 */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t.holdingPeriod}</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-gray-500" />
              <span className="text-sm font-medium text-gray-900">
                {formatHoldingPeriod(holdingPeriod)}
              </span>
            </div>
          </div>
          
          <div className="flex justify-between items-start">
            <span className="text-sm text-gray-600">{t.tradingFee}</span>
            <div className="text-right">
              <div className="font-medium text-gray-900">
                {tradingFee}
              </div>
              {isFreeTrading && (
                <div className="text-xs text-gray-500">
                  {t.freeTradingNote}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">{t.fundingRate}</span>
            <span className="text-sm font-medium text-gray-900">
              {fundingRate}%
            </span>
          </div>
        </div>

        {/* 确认按钮 */}
        <div className="pt-4">
          <Button 
            onClick={onConfirm}
            className="w-full bg-lime-400 hover:bg-lime-500 text-black font-medium py-3 rounded-xl transition-colors"
          >
            {t.confirmOrder}
          </Button>
        </div>

        {/* 时间戳 */}
        {/* <div className="text-center">
          <span className="text-xs text-gray-400">
            {new Date().toLocaleTimeString('zh-CN', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div> */}
      </CardContent>
    </Card>
  )
}