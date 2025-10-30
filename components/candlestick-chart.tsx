"use client"

import { useState, useEffect } from "react"
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts"
import { CandlestickData } from "@/lib/stocks-api"
import { format } from "date-fns"

interface CandlestickChartProps {
  data: CandlestickData[]
  timeframe: string
  loading?: boolean
}

interface ProcessedData {
  datetime: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  bodyHeight: number
  bodyY: number
  wickHeight: number
  wickY: number
  isPositive: boolean
  formattedDate: string
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as ProcessedData
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 shadow-lg">
        <p className="text-white font-medium mb-2">{data.formattedDate}</p>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">开盘:</span>
            <span className="text-white">${data.open.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">最高:</span>
            <span className="text-green-400">${data.high.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">最低:</span>
            <span className="text-red-400">${data.low.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">收盘:</span>
            <span className={data.isPositive ? "text-green-400" : "text-red-400"}>
              ${data.close.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">成交量:</span>
            <span className="text-white">{data.volume.toLocaleString()}</span>
          </div>
        </div>
      </div>
    )
  }
  return null
}

const CandlestickBar = (props: any) => {
  const { payload, x, y, width, height } = props
  if (!payload) return null

  const data = payload as ProcessedData
  const centerX = x + width / 2
  const wickWidth = 1
  const bodyWidth = Math.max(width * 0.6, 2)

  return (
    <g>
      {/* 上下影线 */}
      <line
        x1={centerX}
        y1={y + height - data.wickY}
        x2={centerX}
        y2={y + height - data.wickY - data.wickHeight}
        stroke={data.isPositive ? "#10b981" : "#ef4444"}
        strokeWidth={wickWidth}
      />
      
      {/* 实体 */}
      <rect
        x={centerX - bodyWidth / 2}
        y={y + height - data.bodyY - data.bodyHeight}
        width={bodyWidth}
        height={Math.max(data.bodyHeight, 1)}
        fill={data.isPositive ? "#10b981" : "#ef4444"}
        stroke={data.isPositive ? "#10b981" : "#ef4444"}
        strokeWidth={1}
      />
    </g>
  )
}

export function CandlestickChart({ data, timeframe, loading = false }: CandlestickChartProps) {
  const [processedData, setProcessedData] = useState<ProcessedData[]>([])

  useEffect(() => {
    if (!data || data.length === 0) {
      setProcessedData([])
      return
    }

    // 计算价格范围
    const prices = data.flatMap(d => [d.open, d.high, d.low, d.close])
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const priceRange = maxPrice - minPrice
    const chartHeight = 100 // 相对高度

    const processed = data.map(item => {
      const isPositive = item.close >= item.open
      const bodyTop = Math.max(item.open, item.close)
      const bodyBottom = Math.min(item.open, item.close)
      const bodyHeight = Math.max((bodyTop - bodyBottom) / priceRange * chartHeight, 1)
      const bodyY = (bodyBottom - minPrice) / priceRange * chartHeight
      
      const wickTop = item.high
      const wickBottom = item.low
      const wickHeight = (wickTop - wickBottom) / priceRange * chartHeight
      const wickY = (wickBottom - minPrice) / priceRange * chartHeight

      // 格式化日期显示
      let formattedDate: string
      const date = new Date(item.datetime)
      
      switch (timeframe) {
        case '1D':
          formattedDate = format(date, 'HH:mm')
          break
        case '1W':
          formattedDate = format(date, 'MM/dd HH:mm')
          break
        case '1M':
        case '3M':
          formattedDate = format(date, 'MM/dd')
          break
        case '1Y':
          formattedDate = format(date, 'yyyy/MM')
          break
        case '5Y':
          formattedDate = format(date, 'yyyy/MM')
          break
        default:
          formattedDate = format(date, 'MM/dd')
      }

      return {
        ...item,
        bodyHeight,
        bodyY,
        wickHeight,
        wickY,
        isPositive,
        formattedDate
      }
    })

    setProcessedData(processed)
  }, [data, timeframe])

  if (loading) {
    return (
      <div className="h-64 bg-gray-800/50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto mb-2"></div>
          <p className="text-gray-500 text-sm">加载图表数据...</p>
        </div>
      </div>
    )
  }

  if (!processedData || processedData.length === 0) {
    return (
      <div className="h-64 bg-gray-800/50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-500 text-sm">暂无图表数据</div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={processedData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="#374151" 
            opacity={0.3}
          />
          <XAxis 
            dataKey="formattedDate"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis 
            domain={['dataMin - 1', 'dataMax + 1']}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
            tickFormatter={(value) => `$${value.toFixed(2)}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="high" 
            shape={<CandlestickBar />}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}