"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, RefreshCw, AlertCircle } from "lucide-react"
import { getStocksList, type StockListItem } from "@/lib/stocks-api"

export default function HKStocksPage() {
  const router = useRouter()
  const [hkStocksData, setHkStocksData] = useState<StockListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // 获取港股数据
  const fetchStocksData = async () => {
    setLoading(true)
    setError(null)
    try {
      const stocks = await getStocksList('HK')
      setHkStocksData(stocks)
      setLastUpdated(new Date())
    } catch (err) {
      setError('Failed to load stock data. Please try again later.')
      console.error('Error loading stocks:', err)
    } finally {
      setLoading(false)
    }
  }

  // 组件挂载时获取数据
  useEffect(() => {
    fetchStocksData()
  }, [])

  const handleStockClick = (symbol: string) => {
    router.push(`/trading/stock/${symbol}`)
  }

  const handleRefresh = () => {
    fetchStocksData()
  }

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-red-400 to-yellow-400 bg-clip-text text-transparent">Hong Kong Stock Trading</span>
          </h1>
          <p className="text-gray-400 text-lg">Trade Hong Kong stocks with real-time market data</p>
          {lastUpdated && (
            <p className="text-gray-500 text-sm mt-2">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl text-red-400">Hong Kong Stocks</CardTitle>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleRefresh}
                disabled={loading}
                className="border-gray-700 text-gray-400 hover:text-white bg-transparent"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-8 h-8 animate-spin text-red-400 mr-3" />
                <span className="text-gray-400">Loading stock data...</span>
              </div>
            )}

            {error && (
              <div className="flex items-center justify-center py-12">
                <AlertCircle className="w-8 h-8 text-red-400 mr-3" />
                <div className="text-center">
                  <p className="text-red-400 mb-2">{error}</p>
                  <Button 
                    onClick={handleRefresh}
                    className="bg-gradient-to-r from-red-500 to-yellow-500 hover:from-red-600 hover:to-yellow-600 text-white font-semibold"
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            )}

            {!loading && !error && hkStocksData.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400">No stock data available</p>
              </div>
            )}

            {!loading && !error && hkStocksData.length > 0 && (
              <div className="grid gap-4">
                {hkStocksData.map((stock, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors cursor-pointer"
                    onClick={() => handleStockClick(stock.symbol)}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-yellow-500 rounded-full flex items-center justify-center text-white font-bold">
                        {stock.symbol.slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-semibold text-white">{stock.symbol}</div>
                        <div className="text-sm text-gray-400">{stock.name}</div>
                        <div className="text-xs text-gray-500">
                          Volume: {stock.volume} • MCap: {stock.marketCap}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-center min-h-[60px]">
                      <div className="font-semibold text-white text-lg mb-1">{stock.price}</div>
                      <div className="flex items-center">
                        {stock.trend === "up" ? (
                          <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                        )}
                        <Badge
                          variant={stock.trend === "up" ? "default" : "destructive"}
                          className={
                            stock.trend === "up" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                          }
                        >
                          {stock.change}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        className="bg-gradient-to-r from-red-500 to-yellow-500 hover:from-red-600 hover:to-yellow-600 text-white font-semibold"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleStockClick(stock.symbol)
                        }}
                      >
                        Trade
                      </Button>
                      <Button
                        className="bg-gradient-to-r from-red-500 to-yellow-500 hover:from-red-600 hover:to-yellow-600 text-white font-semibold"
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push('/ai-chat?agent=james')
                        }}
                      >
                        Talk with James
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
