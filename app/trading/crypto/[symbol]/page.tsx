"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Star,
  Share2,
  Bell,
  BarChart3,
  Building,
  Users,
  Globe,
  Coins,
  ArrowUpDown,
  DollarSign,
  Activity,
  Volume2,
  Target,
  RefreshCw,
  MessageCircle,
  X,
  Send,
  Loader2
} from "lucide-react"
import { FloatingAIChat } from "@/components/floating-ai-chat"
import { apiService, PlaceOrderRequest, QuickTradeRequest } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"

interface CryptoData {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  high24h: number;
  low24h: number;
  openPrice: number;
  category: string;
  logo: string;
  description: string;
  founded: string;
  creator: string;
  website: string;
  blockchain: string;
  supply: string;
  maxSupply: string;
  rank: number;
}

export default function CryptoDetailPage() {
  const params = useParams()
  const router = useRouter()
  const symbol = params.symbol as string
  
  const [activeTab, setActiveTab] = useState("overview")
  const [timeframe, setTimeframe] = useState("1D")
  const [isFavorite, setIsFavorite] = useState(false)
  const [isMarketOrder, setIsMarketOrder] = useState(true)
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [targetPrice, setTargetPrice] = useState("")
  const [estimatedCost, setEstimatedCost] = useState(0)
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [toCurrency, setToCurrency] = useState(symbol)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState([
    { id: 1, text: "Hello! I'm your AI trading assistant. How can I help you today?", isBot: true }
  ])
  const [newMessage, setNewMessage] = useState('')
  const [klineData, setKlineData] = useState([])
  const [klineLoading, setKlineLoading] = useState(false)
  const [klineError, setKlineError] = useState('')
  const [selectedInterval, setSelectedInterval] = useState('1h')
  const [isTrading, setIsTrading] = useState(false)
  const [tradingError, setTradingError] = useState('')
  const [tradingSuccess, setTradingSuccess] = useState('')
  
  const { user } = useAuth()
  
  // Binance API integration states
  const [cryptoData, setCryptoData] = useState<CryptoData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Binance API function
  const fetchCryptoData = async (cryptoSymbol: string) => {
    try {
      setLoading(true)
      setError(null)
      
      // Convert symbol to Binance format (e.g., BTC -> BTCUSDT)
      const binanceSymbol = `${cryptoSymbol}USDT`
      
      const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${binanceSymbol}`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch data: ${response.status}`)
      }
      
      const data = await response.json()
      
      // Transform Binance data to our format
      const transformedData = {
        name: getCryptoName(cryptoSymbol),
        symbol: cryptoSymbol,
        price: parseFloat(data.lastPrice),
        change: parseFloat(data.priceChange),
        changePercent: parseFloat(data.priceChangePercent),
        volume: formatVolume(parseFloat(data.volume)),
        marketCap: "N/A", // Binance doesn't provide market cap in this endpoint
        high24h: parseFloat(data.highPrice),
        low24h: parseFloat(data.lowPrice),
        openPrice: parseFloat(data.openPrice),
        category: getCryptoCategory(cryptoSymbol),
        logo: getCryptoLogo(cryptoSymbol),
        description: getCryptoDescription(cryptoSymbol),
        founded: getCryptoFounded(cryptoSymbol),
        creator: getCryptoCreator(cryptoSymbol),
        website: getCryptoWebsite(cryptoSymbol),
        blockchain: getCryptoBlockchain(cryptoSymbol),
        supply: "N/A", // Would need additional API call
        maxSupply: "N/A", // Would need additional API call
        rank: getCryptoRank(cryptoSymbol)
      }
      
      setCryptoData(transformedData)
      setLastUpdated(new Date())
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch cryptocurrency data')
      console.error('Error fetching crypto data:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fetch K-line data from Binance API
  const fetchKlineData = async (cryptoSymbol: string, interval = '1h', limit = 100) => {
    try {
      setKlineLoading(true)
      setKlineError('')
      
      const response = await fetch(
        `https://api.binance.com/api/v3/klines?symbol=${cryptoSymbol}USDT&interval=${interval}&limit=${limit}`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      
      // Transform Binance K-line data to chart format
      const transformedData = data.map((kline: any[], index: number) => ({
        time: kline[0], // Open time
        open: parseFloat(kline[1]), // Open price
        high: parseFloat(kline[2]), // High price
        low: parseFloat(kline[3]), // Low price
        close: parseFloat(kline[4]), // Close price
        volume: parseFloat(kline[5]), // Volume
        closeTime: kline[6], // Close time
        index: index
      }))
      
      setKlineData(transformedData)
      console.log(`Fetched ${cryptoSymbol} K-line data for ${interval}:`, transformedData.length, 'candles')
    } catch (err: any) {
      console.error('Error fetching K-line data:', err)
      setKlineError(err.message || 'Failed to fetch K-line data')
    } finally {
      setKlineLoading(false)
    }
  }

  // Helper functions for crypto metadata
  const getCryptoName = (symbol: string) => {
    const names = {
      'BTC': 'Bitcoin',
      'ETH': 'Ethereum', 
      'BNB': 'BNB',
      'ADA': 'Cardano',
      'SOL': 'Solana',
      'DOGE': 'Dogecoin'
    }
    return names[symbol] || symbol
  }

  const getCryptoCategory = (symbol: string) => {
    const categories = {
      'BTC': 'Cryptocurrency',
      'ETH': 'Smart Contract Platform',
      'BNB': 'Exchange Token',
      'ADA': 'Smart Contract Platform',
      'SOL': 'Smart Contract Platform',
      'DOGE': 'Meme Coin'
    }
    return categories[symbol] || 'Cryptocurrency'
  }

  const getCryptoLogo = (symbol: string) => {
    const logos = {
      'BTC': 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
      'ETH': 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
      'BNB': 'https://cryptologos.cc/logos/bnb-bnb-logo.png',
      'ADA': 'https://cryptologos.cc/logos/cardano-ada-logo.png',
      'SOL': 'https://cryptologos.cc/logos/solana-sol-logo.png',
      'DOGE': 'https://cryptologos.cc/logos/dogecoin-doge-logo.png'
    }
    return logos[symbol] || '/placeholder.svg'
  }

  const getCryptoDescription = (symbol: string) => {
    const descriptions = {
      'BTC': 'Bitcoin is the world\'s first and largest cryptocurrency by market capitalization. It operates on a decentralized peer-to-peer network without the need for intermediaries.',
      'ETH': 'Ethereum is a decentralized platform that runs smart contracts and serves as the foundation for thousands of decentralized applications (dApps).',
      'BNB': 'BNB is the native cryptocurrency of the Binance ecosystem, used for trading fee discounts and various utilities within the Binance Smart Chain.',
      'ADA': 'Cardano is a proof-of-stake blockchain platform that aims to provide a more sustainable and scalable infrastructure for smart contracts and dApps.',
      'SOL': 'Solana is a high-performance blockchain supporting builders around the world creating crypto apps that scale today.',
      'DOGE': 'Dogecoin is a cryptocurrency featuring a likeness of the Shiba Inu dog from the &quot;Doge&quot; Internet meme as its logo.'
    }
    return descriptions[symbol] || 'A popular cryptocurrency.'
  }

  const getCryptoFounded = (symbol: string) => {
    const founded = {
      'BTC': '2009',
      'ETH': '2015',
      'BNB': '2017',
      'ADA': '2017',
      'SOL': '2020',
      'DOGE': '2013'
    }
    return founded[symbol] || 'N/A'
  }

  const getCryptoCreator = (symbol: string) => {
    const creators = {
      'BTC': 'Satoshi Nakamoto',
      'ETH': 'Vitalik Buterin',
      'BNB': 'Binance',
      'ADA': 'Charles Hoskinson',
      'SOL': 'Anatoly Yakovenko',
      'DOGE': 'Billy Markus & Jackson Palmer'
    }
    return creators[symbol] || 'N/A'
  }

  const getCryptoWebsite = (symbol: string) => {
    const websites = {
      'BTC': 'bitcoin.org',
      'ETH': 'ethereum.org',
      'BNB': 'binance.com',
      'ADA': 'cardano.org',
      'SOL': 'solana.com',
      'DOGE': 'dogecoin.com'
    }
    return websites[symbol] || 'N/A'
  }

  const getCryptoBlockchain = (symbol: string) => {
    const blockchains = {
      'BTC': 'Bitcoin',
      'ETH': 'Ethereum',
      'BNB': 'BNB Chain',
      'ADA': 'Cardano',
      'SOL': 'Solana',
      'DOGE': 'Dogecoin'
    }
    return blockchains[symbol] || symbol
  }

  const getCryptoRank = (symbol: string) => {
    const ranks = {
      'BTC': 1,
      'ETH': 2,
      'BNB': 4,
      'ADA': 8,
      'SOL': 5,
      'DOGE': 9
    }
    return ranks[symbol] || 999
  }

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) {
      return `${(volume / 1e9).toFixed(1)}B`
    } else if (volume >= 1e6) {
      return `${(volume / 1e6).toFixed(1)}M`
    } else if (volume >= 1e3) {
      return `${(volume / 1e3).toFixed(1)}K`
    }
    return volume.toString()
  }

  // Use API data as current crypto
  const currentCrypto = cryptoData

  // Fetch data on component mount and when symbol changes
  useEffect(() => {
    if (symbol) {
      fetchCryptoData(symbol)
      fetchKlineData(symbol, selectedInterval)
    }
  }, [symbol, selectedInterval])

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    if (!symbol) return
    
    const interval = setInterval(() => {
      fetchCryptoData(symbol)
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [symbol])

  useEffect(() => {
    if (fromAmount && currentCrypto) {
      const amount = parseFloat(fromAmount)
      if (!isNaN(amount)) {
        setEstimatedCost(amount * currentCrypto.price)
      }
    }
  }, [fromAmount, currentCrypto])

  // Calculate quantity from amount
  useEffect(() => {
    if (fromAmount && currentCrypto && currentCrypto.price > 0) {
      const amount = parseFloat(fromAmount)
      if (!isNaN(amount)) {
        const quantity = amount / currentCrypto.price
        setToAmount(quantity.toFixed(8))
      }
    }
  }, [fromAmount, currentCrypto])

  // Handle buy/sell actions
  const handleTrade = async (side: 'BUY' | 'SELL') => {
    if (!user) {
      setTradingError('Please login to trade')
      return
    }

    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      setTradingError('Please enter a valid amount')
      return
    }

    if (!currentCrypto) {
      setTradingError('Crypto data not available')
      return
    }

    setIsTrading(true)
    setTradingError('')
    setTradingSuccess('')

    try {
      const amount = parseFloat(fromAmount)
      
      if (isMarketOrder) {
        // Use quick trade for market orders
        const quickTradeData: QuickTradeRequest = {
          symbol: symbol.toUpperCase(),
          side,
          amount,
          market: 'US', // Assuming crypto is traded as US market
          currency: 'USD',
          slippage: 0.5
        }

        const result = await apiService.quickTrade(quickTradeData)
        
        if (result.success && result.data) {
          setTradingSuccess(`${side} order placed successfully! Order ID: ${result.data.id}`)
          // Reset form
          setFromAmount('')
          setToAmount('')
        } else {
          setTradingError(result.error || result.message || 'Trade failed')
        }
      } else {
        // Use place order for limit orders
        if (!targetPrice || parseFloat(targetPrice) <= 0) {
          setTradingError('Please enter a valid target price for limit orders')
          setIsTrading(false)
          return
        }

        const quantity = amount / parseFloat(targetPrice)
        
        const orderData: PlaceOrderRequest = {
          symbol: symbol.toUpperCase(),
          side,
          type: 'LIMIT',
          quantity,
          price: parseFloat(targetPrice),
          market: 'US',
          currency: 'USD',
          timeInForce: 'DAY'
        }

        const result = await apiService.placeOrder(orderData)
        
        if (result.success && result.data) {
          setTradingSuccess(`${side} limit order placed successfully! Order ID: ${result.data.id}`)
          // Reset form
          setFromAmount('')
          setToAmount('')
          setTargetPrice('')
        } else {
          setTradingError(result.error || result.message || 'Order failed')
        }
      }
    } catch (error) {
      console.error('Trading error:', error)
      setTradingError('An unexpected error occurred')
    } finally {
      setIsTrading(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-purple-900 to-black pt-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <h1 className="text-2xl font-bold text-white mb-4">Loading {symbol} Data...</h1>
          <p className="text-gray-400">Fetching real-time data from Binance</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-purple-900 to-black pt-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Error Loading Data</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <div className="space-x-4">
            <Button 
              onClick={() => fetchCryptoData(symbol)} 
              className="bg-gradient-to-r from-orange-500 to-purple-500 hover:from-orange-600 hover:to-purple-600"
            >
              Retry
            </Button>
            <Button 
              onClick={() => router.back()} 
              variant="outline" 
              className="border-gray-700 text-gray-400 hover:text-white bg-transparent"
            >
              Go Back
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // No data state
  if (!currentCrypto) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-purple-900 to-black pt-20 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Cryptocurrency Not Found</h1>
          <p className="text-gray-400 mb-6">The cryptocurrency symbol "{symbol}" was not found or is not supported.</p>
          <Button onClick={() => router.back()} className="bg-gradient-to-r from-orange-500 to-purple-500 hover:from-orange-600 hover:to-purple-600">
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  const keyMetrics = [
    { label: "24h Volume", value: `$${currentCrypto.volume}` },
    { label: "24h High", value: `$${currentCrypto.high24h?.toLocaleString() || 'N/A'}` },
    { label: "24h Low", value: `$${currentCrypto.low24h?.toLocaleString() || 'N/A'}` },
    { label: "24h Open", value: `$${currentCrypto.openPrice?.toLocaleString() || 'N/A'}` },
    { label: "Market Rank", value: `#${currentCrypto.rank}` },
    { label: "Last Updated", value: lastUpdated ? lastUpdated.toLocaleTimeString() : 'N/A' }
  ]

  const newsData = [
    {
      title: `${currentCrypto.name} Reaches New Monthly High`,
      summary: "Strong institutional adoption drives price momentum",
      time: "2 hours ago",
      source: "CoinDesk",
    },
    {
      title: `Major Exchange Lists ${currentCrypto.symbol} Futures`,
      summary: "Increased liquidity expected with derivatives trading",
      time: "4 hours ago",
      source: "CoinTelegraph",
    },
    {
      title: `${currentCrypto.name} Network Upgrade Successful`,
      summary: "Latest protocol improvements enhance scalability",
      time: "1 day ago",
      source: "Decrypt",
    },
  ]

  const timeframes = ["1D", "5D", "1M", "3M", "6M", "1Y", "5Y"]
  const klineIntervals = [
    { label: '1m', value: '1m' },
    { label: '5m', value: '5m' },
    { label: '15m', value: '15m' },
    { label: '1h', value: '1h' },
    { label: '4h', value: '4h' },
    { label: '1d', value: '1d' }
  ]

  // K-line Chart Component
  const KlineChart = ({ data, loading, error }) => {
    if (loading) {
      return (
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-orange-400 mx-auto mb-2 animate-spin" />
            <p className="text-gray-400">Loading K-line data...</p>
          </div>
        </div>
      )
    }

    if (error) {
      return (
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <p className="text-red-400 mb-2">Failed to load K-line data</p>
            <p className="text-sm text-gray-500">{error}</p>
            <Button 
              onClick={() => fetchKlineData(symbol, selectedInterval)}
              className="mt-4 bg-gradient-to-r from-orange-500 to-purple-500 hover:from-orange-600 hover:to-purple-600"
              size="sm"
            >
              Retry
            </Button>
          </div>
        </div>
      )
    }

    if (!data || data.length === 0) {
      return (
        <div className="h-80 flex items-center justify-center bg-gradient-to-br from-orange-500/10 to-purple-500/10 rounded-lg">
          <div className="text-center">
            <BarChart3 className="w-16 h-16 text-orange-400 mx-auto mb-4" />
            <p className="text-gray-400">No K-line data available</p>
            <p className="text-sm text-gray-500">Real-time {currentCrypto.symbol} K-line data</p>
          </div>
        </div>
      )
    }

    // Calculate chart dimensions and scales
    const chartWidth = 800
    const chartHeight = 300
    const padding = 40
    const candleWidth = Math.max(2, (chartWidth - padding * 2) / data.length - 1)
    
    const prices = data.flatMap(d => [d.high, d.low, d.open, d.close])
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const priceRange = maxPrice - minPrice
    const priceScale = (chartHeight - padding * 2) / priceRange

    const formatPrice = (price) => {
      if (price >= 1000) return `$${(price / 1000).toFixed(1)}k`
      if (price >= 1) return `$${price.toFixed(2)}`
      return `$${price.toFixed(6)}`
    }

    const formatTime = (timestamp) => {
      const date = new Date(timestamp)
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      })
    }

    return (
      <div className="h-80 bg-gradient-to-br from-orange-500/5 to-purple-500/5 rounded-lg p-4">
        <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = padding + (chartHeight - padding * 2) * ratio
            const price = maxPrice - (priceRange * ratio)
            return (
              <g key={i}>
                <line 
                  x1={padding} 
                  y1={y} 
                  x2={chartWidth - padding} 
                  y2={y} 
                  stroke="#374151" 
                  strokeWidth="0.5"
                  opacity="0.3"
                />
                <text 
                  x={padding - 5} 
                  y={y + 4} 
                  fill="#9CA3AF" 
                  fontSize="10" 
                  textAnchor="end"
                >
                  {formatPrice(price)}
                </text>
              </g>
            )
          })}
          
          {/* K-line candles */}
          {data.map((candle, index) => {
            const x = padding + (index * (candleWidth + 1))
            const isGreen = candle.close >= candle.open
            const color = isGreen ? '#10B981' : '#EF4444'
            
            const highY = padding + (maxPrice - candle.high) * priceScale
            const lowY = padding + (maxPrice - candle.low) * priceScale
            const openY = padding + (maxPrice - candle.open) * priceScale
            const closeY = padding + (maxPrice - candle.close) * priceScale
            
            const bodyTop = Math.min(openY, closeY)
            const bodyBottom = Math.max(openY, closeY)
            const bodyHeight = Math.max(1, bodyBottom - bodyTop)
            
            return (
              <g key={index}>
                {/* Wick */}
                <line 
                  x1={x + candleWidth / 2} 
                  y1={highY} 
                  x2={x + candleWidth / 2} 
                  y2={lowY} 
                  stroke={color} 
                  strokeWidth="1"
                />
                {/* Body */}
                <rect 
                  x={x} 
                  y={bodyTop} 
                  width={candleWidth} 
                  height={bodyHeight}
                  fill={isGreen ? color : 'transparent'}
                  stroke={color}
                  strokeWidth="1"
                />
              </g>
            )
          })}
          
          {/* Time labels */}
          {data.filter((_, i) => i % Math.ceil(data.length / 6) === 0).map((candle, i, filtered) => {
            const originalIndex = data.indexOf(candle)
            const x = padding + (originalIndex * (candleWidth + 1))
            return (
              <text 
                key={originalIndex}
                x={x + candleWidth / 2} 
                y={chartHeight - 10} 
                fill="#9CA3AF" 
                fontSize="10" 
                textAnchor="middle"
              >
                {formatTime(candle.time)}
              </text>
            )
          })}
        </svg>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-purple-900 to-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.back()} className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-4">
              <img
                src={currentCrypto.logo || "/placeholder.svg"}
                alt={`${currentCrypto.name} logo`}
                className="w-16 h-16 rounded-full"
              />
              <div>
                <h1 className="text-3xl font-bold text-white">{currentCrypto.name}</h1>
                <p className="text-gray-400">
                  {currentCrypto.symbol} • {currentCrypto.category}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchCryptoData(symbol)}
              disabled={loading}
              className="border-gray-700 text-gray-400 hover:text-white bg-transparent"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Updating...' : 'Refresh'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFavorite(!isFavorite)}
              className={`border-gray-700 ${
                isFavorite ? "text-yellow-400" : "text-gray-400"
              } hover:text-yellow-400 bg-transparent`}
            >
              <Star className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
            </Button>
            <Button variant="outline" size="sm" className="border-gray-700 text-gray-400 hover:text-white bg-transparent">
              <Share2 className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" className="border-gray-700 text-gray-400 hover:text-white bg-transparent">
              <Bell className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Price Section */}
        <div className="mb-8">
          <div className="flex items-baseline space-x-4 mb-4">
            <span className="text-5xl font-bold text-white">${currentCrypto.price.toLocaleString()}</span>
            <div className={`flex items-center space-x-1 ${currentCrypto.change >= 0 ? "text-green-400" : "text-red-400"}`}>
              {currentCrypto.change >= 0 ? (
                <TrendingUp className="w-5 h-5" />
              ) : (
                <TrendingDown className="w-5 h-5" />
              )}
              <span className="text-xl font-semibold">
                {currentCrypto.change >= 0 ? "+" : ""}${currentCrypto.change.toFixed(2)}
              </span>
              <span className="text-lg">
                ({currentCrypto.change >= 0 ? "+" : ""}{currentCrypto.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Chart and Tabs */}
          <div className="lg:col-span-2">
            {/* Chart */}
            <Card className="bg-gray-900/50 border-gray-800 mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-white">K-Line Chart</CardTitle>
                  <div className="flex items-center space-x-4">
                    {/* K-line Interval Selector */}
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-400">Interval:</span>
                      <Select value={selectedInterval} onValueChange={(value) => {
                        setSelectedInterval(value)
                        fetchKlineData(symbol, value)
                      }}>
                        <SelectTrigger className="w-20 h-8 bg-gray-800 border-gray-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700">
                          {klineIntervals.map((interval) => (
                            <SelectItem 
                              key={interval.value} 
                              value={interval.value}
                              className="text-white hover:bg-gray-700"
                            >
                              {interval.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* Refresh Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchKlineData(symbol, selectedInterval)}
                      disabled={klineLoading}
                      className="border-gray-700 text-gray-400 hover:text-white bg-transparent"
                    >
                      <RefreshCw className={`w-4 h-4 ${klineLoading ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <KlineChart 
                  data={klineData} 
                  loading={klineLoading} 
                  error={klineError} 
                />
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 bg-gray-800">
                <TabsTrigger value="overview" className="text-white data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-purple-500">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="news" className="text-white data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-purple-500">
                  News
                </TabsTrigger>
                <TabsTrigger value="analysis" className="text-white data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-purple-500">
                  Analysis
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <div className="space-y-6">
                  {/* Key Metrics */}
                  <div className="space-y-4">
                    <h3 className="text-lg text-white font-semibold border-b border-gray-800 pb-2">Key Metrics</h3>
                    <div className="space-y-3">
                      {keyMetrics.map((metric, index) => (
                        <div key={index} className="flex justify-between items-center py-2 px-4 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                          <span className="text-gray-400">{metric.label}</span>
                          <span className="text-white font-medium">{metric.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* About */}
                  <div className="space-y-4">
                    <h3 className="text-lg text-white font-semibold border-b border-gray-800 pb-2">About {currentCrypto.name}</h3>
                    <div className="space-y-4">
                      <p className="text-gray-400 text-sm px-4 py-3 bg-gray-900/30 rounded-lg">{currentCrypto.description}</p>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 py-2 px-4 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                          <Building className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-400">Founded: {currentCrypto.founded}</span>
                        </div>
                        <div className="flex items-center space-x-2 py-2 px-4 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-400">Creator: {currentCrypto.creator}</span>
                        </div>
                        <div className="flex items-center space-x-2 py-2 px-4 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                          <Globe className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-400">Website: {currentCrypto.website}</span>
                        </div>
                        <div className="flex items-center space-x-2 py-2 px-4 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                          <Coins className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-400">Blockchain: {currentCrypto.blockchain}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="news" className="mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg text-white font-semibold border-b border-gray-800 pb-2">Latest News</h3>
                  <div className="space-y-3">
                    {newsData.map((news, index) => (
                      <div
                        key={index}
                        className="p-4 bg-gradient-to-r from-orange-500/10 to-purple-500/10 rounded-lg hover:from-orange-500/20 hover:to-purple-500/20 transition-colors cursor-pointer border border-orange-500/20"
                      >
                        <h4 className="text-white font-medium mb-2">{news.title}</h4>
                        <p className="text-gray-400 text-sm mb-2">{news.summary}</p>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{news.source}</span>
                          <span>{news.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="analysis" className="mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg text-white font-semibold border-b border-gray-800 pb-2">Technical Analysis</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-lg border border-green-500/20">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">Overall Sentiment</span>
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Bullish</Badge>
                      </div>
                      <p className="text-gray-400 text-sm">Technical indicators suggest a positive trend with strong support levels.</p>
                    </div>
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-sm">RSI (14)</span>
                          <span className="text-white font-medium">65.2</span>
                        </div>
                      </div>
                      <div className="p-3 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-400 text-sm">MACD</span>
                          <span className="text-green-400 font-medium">+0.45</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Trading Panel */}
          <div className="lg:col-span-1">
            <Card className="bg-gray-900/50 border-gray-800 sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg text-white flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-orange-400" />
                  Trade {currentCrypto.symbol}
                </CardTitle>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={isMarketOrder}
                      onCheckedChange={setIsMarketOrder}
                      className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-orange-500 data-[state=checked]:to-purple-500"
                    />
                    <Label className="text-sm text-gray-400">
                      {isMarketOrder ? "Market" : "Limit"}
                    </Label>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* From Section */}
                <div className="space-y-2">
                  <Label className="text-sm text-gray-400">From</Label>
                  <div className="flex space-x-2">
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={fromAmount}
                        onChange={(e) => setFromAmount(e.target.value)}
                        className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                      />
                    </div>
                    <Button variant="outline" className="px-3 border-gray-700 text-gray-400 hover:text-white bg-transparent">
                      USD
                    </Button>
                  </div>
                </div>

                {/* Swap Button */}
                <div className="flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full p-2 bg-gradient-to-r from-orange-500/20 to-purple-500/20 hover:from-orange-500/30 hover:to-purple-500/30 border border-orange-500/30"
                  >
                    <ArrowUpDown className="w-4 h-4 text-orange-400" />
                  </Button>
                </div>

                {/* To Section */}
                <div className="space-y-2">
                  <Label className="text-sm text-gray-400">To</Label>
                  <div className="flex space-x-2">
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={toAmount}
                        onChange={(e) => setToAmount(e.target.value)}
                        className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                      />
                    </div>
                    <Button variant="outline" className="px-3 border-gray-700 text-gray-400 hover:text-white bg-transparent">
                      {currentCrypto.symbol}
                    </Button>
                  </div>
                </div>

                {/* Target Price for Limit Orders */}
                {!isMarketOrder && (
                  <div className="space-y-2">
                    <Label className="text-sm text-gray-400 flex items-center">
                      <Target className="w-4 h-4 mr-1" />
                      Target Price
                    </Label>
                    <div className="flex space-x-2">
                      <div className="flex-1">
                        <Input
                          type="number"
                          placeholder={currentCrypto.price.toString()}
                          value={targetPrice}
                          onChange={(e) => setTargetPrice(e.target.value)}
                          className="bg-gray-800 border-gray-700 text-white placeholder-gray-500"
                        />
                      </div>
                      <Button variant="outline" className="px-3 border-gray-700 text-gray-400 hover:text-white bg-transparent">
                        USD
                      </Button>
                    </div>
                  </div>
                )}

                {/* Trading Info */}
                <div className="space-y-3 p-4 bg-gradient-to-r from-orange-500/5 to-purple-500/5 rounded-lg border border-orange-500/20">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Current Price</span>
                    <span className="text-white">${currentCrypto.price.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">24h Change</span>
                    <span className={currentCrypto.change >= 0 ? "text-green-400" : "text-red-400"}>
                      {currentCrypto.change >= 0 ? "+" : ""}{currentCrypto.changePercent.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Volume (24h)</span>
                    <span className="text-white">${currentCrypto.volume}</span>
                  </div>
                  {estimatedCost > 0 && (
                    <div className="flex justify-between text-sm pt-2 border-t border-gray-700">
                      <span className="text-gray-400">Estimated Cost</span>
                      <span className="text-white font-medium">${estimatedCost.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Error/Success Messages */}
                {tradingError && (
                  <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
                    <p className="text-red-400 text-sm">{tradingError}</p>
                  </div>
                )}
                {tradingSuccess && (
                  <div className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
                    <p className="text-green-400 text-sm">{tradingSuccess}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    onClick={() => handleTrade('BUY')}
                    disabled={isTrading || !user}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-medium py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isTrading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <DollarSign className="w-4 h-4 mr-2" />
                    )}
                    {isTrading ? 'Processing...' : (isMarketOrder ? "Buy Now" : "Buy Limit")}
                  </Button>
                  <Button 
                    onClick={() => handleTrade('SELL')}
                    disabled={isTrading || !user}
                    variant="outline"
                    className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white font-medium py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isTrading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <DollarSign className="w-4 h-4 mr-2" />
                    )}
                    {isTrading ? 'Processing...' : (isMarketOrder ? "Sell Now" : "Sell Limit")}
                  </Button>
                </div>
                
                {!user && (
                  <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
                    <p className="text-yellow-400 text-sm text-center">Please login to start trading</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <FloatingAIChat />
    </div>
  )
}