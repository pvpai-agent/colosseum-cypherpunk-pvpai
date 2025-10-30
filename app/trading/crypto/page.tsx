"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react"
import { FloatingAIChat } from "@/components/floating-ai-chat"

interface CryptoData {
  symbol: string
  name: string
  price: string
  change: string
  trend: "up" | "down"
  volume: string
  marketCap: string
  priceChangePercent: string
}

interface BinanceTickerData {
  symbol: string
  lastPrice: string
  priceChangePercent: string
  volume: string
  quoteVolume: string
}

export default function CryptoPage() {
  const router = useRouter()
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  // Cryptocurrency mapping table
  const cryptoMapping = {
    'BTCUSDT': { symbol: 'BTC', name: 'Bitcoin' },
    'ETHUSDT': { symbol: 'ETH', name: 'Ethereum' },
    'BNBUSDT': { symbol: 'BNB', name: 'BNB' },
    'ADAUSDT': { symbol: 'ADA', name: 'Cardano' },
    'SOLUSDT': { symbol: 'SOL', name: 'Solana' },
    'DOGEUSDT': { symbol: 'DOGE', name: 'Dogecoin' },
    'XRPUSDT': { symbol: 'XRP', name: 'XRP' },
    'MATICUSDT': { symbol: 'MATIC', name: 'Polygon' },
  }

  // 格式化数字
  const formatNumber = (num: number): string => {
    if (num >= 1e9) {
      return (num / 1e9).toFixed(1) + 'B'
    } else if (num >= 1e6) {
      return (num / 1e6).toFixed(1) + 'M'
    } else if (num >= 1e3) {
      return (num / 1e3).toFixed(1) + 'K'
    }
    return num.toFixed(2)
  }

  // 格式化价格
  const formatPrice = (price: string): string => {
    const num = parseFloat(price)
    if (num >= 1) {
      return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    } else {
      return '$' + num.toFixed(4)
    }
  }

  // 获取加密货币数据
  const fetchCryptoData = async () => {
    try {
      setError(null)
      console.log('Fetching crypto data from Binance API...')
      console.log('Target symbols:', Object.keys(cryptoMapping))
      
      // 尝试使用多个符号的API调用
      const symbols = Object.keys(cryptoMapping)
      const symbolsParam = JSON.stringify(symbols)
      const apiUrl = `https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(symbolsParam)}`
      
      console.log('API URL:', apiUrl)
      
      const response = await fetch(apiUrl)
      
      if (!response.ok) {
        console.log('Multi-symbol API failed, trying individual calls...')
        // 如果多符号API失败，尝试单独获取每个符号
        const promises = symbols.map(async (symbol) => {
          const singleResponse = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`)
          if (singleResponse.ok) {
            return await singleResponse.json()
          }
          return null
        })
        
        const results = await Promise.all(promises)
        const validResults = results.filter(result => result !== null)
        
        if (validResults.length === 0) {
          throw new Error('Failed to fetch any cryptocurrency data')
        }
        
        console.log('Individual API calls successful:', validResults.length, 'symbols')
        
        const formattedData: CryptoData[] = validResults.map((item) => {
          const mapping = cryptoMapping[item.symbol as keyof typeof cryptoMapping]
          const priceChangePercent = parseFloat(item.priceChangePercent)
          const volume = parseFloat(item.volume)
          const quoteVolume = parseFloat(item.quoteVolume)
          
          return {
            symbol: mapping.symbol,
            name: mapping.name,
            price: formatPrice(item.lastPrice),
            change: `${priceChangePercent >= 0 ? '+' : ''}${priceChangePercent.toFixed(2)}%`,
            trend: priceChangePercent >= 0 ? 'up' : 'down',
            volume: '$' + formatNumber(quoteVolume),
            marketCap: '--', // Binance API不直接提供市值数据
            priceChangePercent: item.priceChangePercent
          }
        })
        
        console.log('Formatted data from individual calls:', formattedData)
        setCryptoData(formattedData)
        setLastUpdate(new Date())
        return
      }

      const allData: BinanceTickerData[] = await response.json()
      console.log('Received data from multi-symbol API:', allData.length, 'symbols')
      
      if (allData.length === 0) {
        throw new Error('No cryptocurrency data received from API')
      }
      
      const formattedData: CryptoData[] = allData.map((item) => {
        const mapping = cryptoMapping[item.symbol as keyof typeof cryptoMapping]
        const priceChangePercent = parseFloat(item.priceChangePercent)
        const volume = parseFloat(item.volume)
        const quoteVolume = parseFloat(item.quoteVolume)
        
        return {
          symbol: mapping.symbol,
          name: mapping.name,
          price: formatPrice(item.lastPrice),
          change: `${priceChangePercent >= 0 ? '+' : ''}${priceChangePercent.toFixed(2)}%`,
          trend: priceChangePercent >= 0 ? 'up' : 'down',
          volume: '$' + formatNumber(quoteVolume),
          marketCap: '--', // Binance API不直接提供市值数据
          priceChangePercent: item.priceChangePercent
        }
      })

      console.log('Formatted data from multi-symbol API:', formattedData)
      setCryptoData(formattedData)
      setLastUpdate(new Date())
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      console.error('Error fetching crypto data:', err)
      console.error('Error details:', {
        message: errorMessage,
        timestamp: new Date().toISOString()
      })
    } finally {
      setLoading(false)
    }
  }

  // 手动刷新数据
  const handleRefresh = () => {
    setLoading(true)
    fetchCryptoData()
  }

  useEffect(() => {
    fetchCryptoData()
    
    // 每30秒自动刷新数据
    const interval = setInterval(fetchCryptoData, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const handleCryptoClick = (symbol: string) => {
    router.push(`/trading/crypto/${symbol}`)
  }

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-orange-400 to-purple-400 bg-clip-text text-transparent">Cryptocurrency Trading</span>
          </h1>
          <p className="text-gray-400 text-lg">Trade cryptocurrencies with real-time data and AI insights</p>
        </div>

        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl text-orange-400">Cryptocurrencies</CardTitle>
              <div className="flex items-center space-x-4">
                {lastUpdate && (
                  <span className="text-xs text-gray-500">
                    Last updated: {lastUpdate.toLocaleTimeString()}
                  </span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={loading}
                  className="border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-4 bg-red-900/20 border border-red-800 rounded-lg">
                <p className="text-red-400 text-sm">Error: {error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  className="mt-2 border-red-600 text-red-400 hover:bg-red-900/20"
                >
                  Retry
                </Button>
              </div>
            )}
            
            {loading && cryptoData.length === 0 ? (
              <div className="grid gap-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg animate-pulse">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-700 rounded-full"></div>
                      <div>
                        <div className="h-4 bg-gray-700 rounded w-16 mb-2"></div>
                        <div className="h-3 bg-gray-700 rounded w-24 mb-1"></div>
                        <div className="h-3 bg-gray-700 rounded w-32"></div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="h-5 bg-gray-700 rounded w-20 mb-2"></div>
                      <div className="h-4 bg-gray-700 rounded w-16"></div>
                    </div>
                    <div className="h-9 bg-gray-700 rounded w-16"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-4">
                {cryptoData.map((crypto, index) => (
                  <div
                    key={crypto.symbol}
                    className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors cursor-pointer"
                    onClick={() => handleCryptoClick(crypto.symbol)}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        {crypto.symbol.slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-semibold text-white">{crypto.symbol}</div>
                        <div className="text-sm text-gray-400">{crypto.name}</div>
                        <div className="text-xs text-gray-500">
                          Volume: {crypto.volume} • MCap: {crypto.marketCap}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-semibold text-white text-lg">{crypto.price}</div>
                      <div className="flex items-center justify-end">
                        {crypto.trend === "up" ? (
                          <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                        )}
                        <Badge
                          variant={crypto.trend === "up" ? "default" : "destructive"}
                          className={
                            crypto.trend === "up" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                          }
                        >
                          {crypto.change}
                        </Badge>
                      </div>
                    </div>

                    <Button
                      className="bg-gradient-to-r from-orange-500 to-purple-500 hover:from-orange-600 hover:to-purple-600 text-white font-semibold"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCryptoClick(crypto.symbol)
                      }}
                    >
                      Trade
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <FloatingAIChat 
        stockSymbol="CRYPTO"
        stockName="Cryptocurrency Market"
        stockPrice="--"
        stockChange="--"
        stockChangePercent="--"
      />
    </div>
  )
}