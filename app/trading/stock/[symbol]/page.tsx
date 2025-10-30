"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { 
  getStockQuote, 
  getStockTimeSeries, 
  getTimeSeriesParams, 
  StockQuoteResponse, 
  CandlestickData,
  buyStock,
  sellStock,
  getWallet,
  getPortfolio,
  getHoldings,
  isAuthenticated,
  WalletInfo,
  PortfolioInfo,
  HoldingInfo,
  TradeRequest,
  TradeResponse
} from "@/lib/stocks-api"
import { apiService } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FloatingAIChat } from "@/components/floating-ai-chat"
import { CandlestickChart } from "@/components/candlestick-chart"
import { toast } from "sonner"
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Star,
  Share2,
  Bell,
  BarChart3,
  Calendar,
  DollarSign,
  Users,
  Building,
  Globe,
  ArrowUpDown,
} from "lucide-react"

export default function StockDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("overview")
  const [timeframe, setTimeframe] = useState("1D")
  const [isFavorite, setIsFavorite] = useState(false)
  const [tradeSide, setTradeSide] = useState<"buy" | "sell">("sell")
  const [orderType, setOrderType] = useState<"market" | "limit">("market")
  const [quantity, setQuantity] = useState(0)
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [limitPrice, setLimitPrice] = useState("")
  const [fromAsset, setFromAsset] = useState<"USD" | "STOCK">("STOCK")
  const [toAsset, setToAsset] = useState<"USD" | "STOCK">("USD")
  
  // Stock data state
  const [stockData, setStockData] = useState<StockQuoteResponse | null>(null)
  const [chartData, setChartData] = useState<CandlestickData[]>([])
  const [loading, setLoading] = useState(true)
  const [chartLoading, setChartLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Trading state
  const [walletInfo, setWalletInfo] = useState<WalletInfo | null>(null)
  const [portfolioInfo, setPortfolioInfo] = useState<PortfolioInfo | null>(null)
  const [holdings, setHoldings] = useState<HoldingInfo[]>([])
  const [isTrading, setIsTrading] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [pendingTrade, setPendingTrade] = useState<TradeRequest | null>(null)

  // Fetch stock data on component mount and when symbol changes
  useEffect(() => {
    const fetchStockData = async () => {
      if (!params.symbol) return
      
      setLoading(true)
      setError(null)
      
      try {
        const data = await getStockQuote(params.symbol as string)
        if (data) {
          setStockData(data)
        } else {
          setError(`Stock data not found for symbol: ${params.symbol}`)
        }
      } catch (err) {
        setError('Failed to load stock data. Please try again later.')
        console.error('Error fetching stock data:', err)
      } finally {
        setLoading(false)
      }
    }
    
    fetchStockData()
  }, [params.symbol])
  
  // Fetch user trading data if authenticated
  useEffect(() => {
    const fetchTradingData = async () => {
      if (!isAuthenticated()) return
      
      try {
        // Use apiService to get wallet balance and holdings
        const [walletResponse, holdingsResponse] = await Promise.all([
          apiService.getWalletBalanceSummary(),
          apiService.getHoldings()
        ])
        
        // Process wallet data
        if (walletResponse.success) {
          const walletData = walletResponse.data
          // Find USD wallet or create default
          const usdWallet = walletData.wallets?.find((w: any) => w.currency === 'USD')
          setWalletInfo({
            balance: usdWallet?.balance || 0,
            currency: 'USD'
          })
        }
        
        // Process holdings data
        if (holdingsResponse.success) {
          const holdingsData = holdingsResponse.data?.data || []
          setHoldings(Array.isArray(holdingsData) ? holdingsData : [])
        }
        
        // Keep portfolio info for compatibility (can be removed if not needed)
        setPortfolioInfo({ totalValue: 0, currency: 'USD' })
      } catch (err) {
        console.error('Error fetching trading data:', err)
      }
    }
    
    fetchTradingData()
  }, [params.symbol])

  // Fetch chart data when symbol or timeframe changes
  useEffect(() => {
    const fetchChartData = async () => {
      if (!params.symbol) return
      
      try {
        setChartLoading(true)
        const { interval, outputsize } = getTimeSeriesParams(timeframe)
        const data = await getStockTimeSeries(params.symbol as string, interval, outputsize)
        setChartData(data)
      } catch (err) {
        console.error('Failed to fetch chart data:', err)
        setChartData([])
      } finally {
        setChartLoading(false)
      }
    }

    fetchChartData()
  }, [params.symbol, timeframe])

  const formatVolume = (volume: number): string => {
    if (volume >= 1000000000) {
      return `${(volume / 1000000000).toFixed(1)}B`;
    } else if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  }

  const currentStock = stockData ? {
    symbol: stockData.symbol || '',
    name: stockData.name || '',
    price: stockData.price || 0,
    us_price: stockData.us_price || stockData.price || 0,
    change: stockData.change || 0,
    us_change: stockData.us_change || stockData.change || 0,
    changePercent: stockData.changePercent || 0,
    currency: stockData.currency || 'USD',
    volume: formatVolume(stockData.volume || 0),
    lastUpdated: stockData.lastUpdated || '',
    // Default values for missing fields
    previousClose: (stockData.us_price || stockData.price || 0) - (stockData.us_change || stockData.change || 0),
    open: stockData.us_price || stockData.price || 0,
    dayRange: 'N/A',
    avgVolume: 'N/A',
    marketCap: 'N/A',
    peRatio: 'N/A',
    eps: 'N/A',
    dividend: 'N/A',
    beta: 'N/A',
    logo: '/placeholder.svg?height=64&width=64&text=' + encodeURIComponent((stockData.symbol || 'S').charAt(0)),
    sector: 'N/A',
    industry: 'N/A',
    employees: 'N/A',
    founded: 'N/A',
    headquarters: 'N/A',
    website: 'N/A',
    description: `${stockData.name || 'Stock'} stock information from live market data.`
  } : null

  const estimatedCost = currentStock ? currentStock.us_price * quantity : 0

  // Calculate conversion when fromAmount changes (使用美元价格计算)
  useEffect(() => {
    if (fromAmount && currentStock?.us_price) {
      const amount = parseFloat(fromAmount);
      const usdPrice = currentStock.us_price || 0;
      if (!isNaN(amount) && usdPrice > 0) {
        if (fromAsset === "USD") {
          // Buying: USD to Stock
          const shares = amount / usdPrice;
          setToAmount(shares.toFixed(6));
        } else {
          // Selling: Stock to USD
          const usdValue = amount * usdPrice;
          setToAmount(usdValue.toFixed(2));
        }
      } else {
        setToAmount("");
      }
    } else {
      setToAmount("");
    }
  }, [fromAmount, currentStock?.us_price, fromAsset]);

  // Trading functions
  const handleTrade = async () => {
    if (!isAuthenticated()) {
      toast.error('Please log in to trade stocks');
      return;
    }

    if (!currentStock) {
      toast.error('Stock data not available');
      return;
    }

    const amount = parseFloat(fromAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    // Prepare trade request
    const tradeRequest: TradeRequest = {
      symbol: currentStock.symbol,
      type: tradeSide,
      orderType: orderType,
      price: orderType === 'limit' ? parseFloat(limitPrice) : undefined
    };

    if (fromAsset === 'USD') {
      // Buying with USD amount
      tradeRequest.amount = amount;
    } else {
      // Selling with stock quantity
      tradeRequest.quantity = amount;
    }

    // Validation checks
    if (tradeSide === 'buy' && walletInfo && fromAsset === 'USD') {
      if (amount > walletInfo.balance) {
        toast.error(`Insufficient balance. Available: $${(walletInfo.balance || 0).toFixed(2)}`);
        return;
      }
    }

    if (tradeSide === 'sell' && fromAsset === 'STOCK') {
      const holdingsArray = Array.isArray(holdings) ? holdings : [];
      const holding = holdingsArray.find(h => h.symbol === currentStock.symbol);
      if (!holding || amount > holding.quantity) {
        const availableShares = holding ? holding.quantity : 0;
        toast.error(`Insufficient shares. Available: ${availableShares}`);
        return;
      }
    }

    if (orderType === 'limit') {
      const price = parseFloat(limitPrice);
      if (!price || price <= 0) {
        toast.error('Please enter a valid limit price');
        return;
      }
    }

    setPendingTrade(tradeRequest);
    setShowConfirmDialog(true);
  };

  const confirmTrade = async () => {
    if (!pendingTrade) return;

    setIsTrading(true);
    setShowConfirmDialog(false);

    try {
      let result: TradeResponse;
      
      if (pendingTrade.type === 'buy') {
        result = await buyStock(pendingTrade);
      } else {
        result = await sellStock(pendingTrade);
      }

      if (result.success) {
        toast.success(result.message);
        // Reset form
        setFromAmount('');
        setToAmount('');
        setLimitPrice('');
        // Refresh trading data
        const [walletResponse, holdingsResponse] = await Promise.all([
          apiService.getWalletBalanceSummary(),
          apiService.getHoldings()
        ]);
        
        if (walletResponse.success) {
          setWalletInfo({ balance: walletResponse.data.usd_balance });
        }
        
        if (holdingsResponse.success) {
          const stockHoldings = holdingsResponse.data.filter(h => h.symbol === params.symbol);
          setHoldings(stockHoldings);
        }
        
        // Keep portfolio info for compatibility
        setPortfolioInfo({ totalValue: walletResponse.data?.total_value || 0 });
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Trade error:', error);
      toast.error('Failed to execute trade. Please try again.');
    } finally {
      setIsTrading(false);
      setPendingTrade(null);
    }
  };

  const cancelTrade = () => {
    setShowConfirmDialog(false);
    setPendingTrade(null);
  };

  // Get current holding for this stock
  const holdingsArray = Array.isArray(holdings) ? holdings : [];
  const currentHolding = holdingsArray.find(h => h.symbol === currentStock?.symbol);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-20 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gradient-to-r from-amber-400 to-yellow-300 mx-auto"></div>
          <p className="text-white mt-4">Loading stock data...</p>
        </div>
      </div>
    )
  }
  
  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-black pt-20 px-4 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-400 mb-4">Error Loading Stock</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <div className="space-x-4">
            <Button onClick={() => window.location.reload()} className="bg-gradient-to-r from-cyan-500 to-blue-500">
              Retry
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/trading")}
              className="border-gray-700 text-gray-400 hover:text-white bg-transparent"
            >
              Browse Stocks
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // 如果找不到股票数据，显示错误页面
  if (!currentStock && !loading) {
    return (
      <div className="min-h-screen bg-black pt-20 px-4 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">Stock Not Found</h1>
          <p className="text-gray-400 mb-6">Sorry, we couldn't find data for symbol "{params.symbol}"</p>
          <div className="space-x-4">
            <Button onClick={() => router.back()} className="bg-gradient-to-r from-cyan-500 to-blue-500">
              Go Back
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/trading")}
              className="border-gray-700 text-gray-400 hover:text-white bg-transparent"
            >
              Browse Stocks
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const keyMetrics = [
    {
      label: "Previous Close",
      value: typeof currentStock.previousClose === "number" ? `$${currentStock.previousClose}` : currentStock.previousClose
    },
    { label: "Open", value: typeof currentStock.open === "number" ? `$${currentStock.open}` : currentStock.open },
    { label: "Day Range", value: currentStock.dayRange },
    { label: "Volume", value: currentStock.volume },
    { label: "Avg Volume", value: currentStock.avgVolume },
    { label: "Market Cap", value: currentStock.marketCap },
    { label: "P/E Ratio", value: currentStock.peRatio },
    { label: "EPS", value: currentStock.eps },
    { label: "Dividend", value: currentStock.dividend },
    { label: "Beta", value: currentStock.beta },
  ]

  const news = [
    {
      title: `${currentStock.symbol} Shows Strong Performance in Q3`,
      time: "2h ago",
      source: "MarketWatch"
    },
    {
      title: `Analyst Upgrades ${currentStock.symbol} to Buy Rating`,
      time: "4h ago", 
      source: "Bloomberg"
    },
    {
      title: `${currentStock.name} Announces Strategic Initiative`,
      time: "1d ago",
      source: "Reuters"
    },
  ]

  // 格式化价格显示 - 显示 ${us_price}(original_price)
  const formatStockPrice = (stockData: typeof currentStock) => {
    if (!stockData) return '$0.00';
    
    const usdPrice = `$${(stockData.us_price || stockData.price).toFixed(2)}`;
    
    // 如果有原始价格且与美元价格不同，显示双价格
    if (stockData.currency && stockData.currency !== 'USD' && stockData.price !== stockData.us_price) {
      const currencySymbol = getCurrencySymbol(stockData.currency);
      const originalPrice = `${currencySymbol}${stockData.price.toFixed(2)}`;
      return `${usdPrice}(${originalPrice})`;
    }
    
    return usdPrice;
  }

  // 格式化变化显示 - 显示美元变化
  const formatChange = (stockData: typeof currentStock) => {
    if (!stockData) return '+$0.00';
    
    const change = stockData.us_change || stockData.change || 0;
    const prefix = change >= 0 ? "+" : "";
    return `${prefix}$${change.toFixed(2)}`;
  }

  // 获取货币符号辅助函数
  const getCurrencySymbol = (currency: string) => {
    const symbols = {
      'HKD': 'HK$',
      'CNY': '¥', 
      'USD': '$'
    };
    return symbols[currency] || currency;
  }

  return (
    <div className="min-h-screen bg-black pt-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center space-x-4">
              <img
                src={currentStock.logo}
                alt={`${currentStock.name} logo`}
                className="w-12 h-12 rounded-full"
              />
              <div>
                <h1 className="text-2xl font-bold text-white">{currentStock.name}</h1>
                <p className="text-gray-400">{currentStock.symbol}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFavorite(!isFavorite)}
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <Star className={`h-5 w-5 ${isFavorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <Bell className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Price and Change */}
        <div className="mb-8">
          <div className="flex items-baseline space-x-4 mb-2">
            <span className="text-4xl font-bold text-white">
              {formatStockPrice(currentStock)}
            </span>
            <div className={`flex items-center space-x-1 ${(currentStock.us_change || currentStock.change) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {(currentStock.us_change || currentStock.change) >= 0 ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              <span className="text-lg font-semibold">
                {formatChange(currentStock)} ({(currentStock.changePercent || 0).toFixed(2)}%)
              </span>
            </div>
          </div>
          <p className="text-gray-400 text-sm">Last updated: {currentStock.lastUpdated}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chart Placeholder */}
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Price Chart</CardTitle>
                  <div className="flex space-x-2">
                    {["1D", "1W", "1M", "3M", "1Y", "5Y"].map((period) => (
                      <Button
                        key={period}
                        variant="ghost"
                        size="sm"
                        onClick={() => setTimeframe(period)}
                        className={`text-xs ${
                          timeframe === period
                            ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-black"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {period}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CandlestickChart 
                  data={chartData} 
                  timeframe={timeframe}
                  loading={chartLoading}
                />
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4 bg-gray-900 border border-gray-800">
                <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r from-amber-400 to-yellow-300 data-[state=active]:text-black">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="news" className="data-[state=active]:bg-gradient-to-r from-amber-400 to-yellow-300 data-[state=active]:text-black">
                  News
                </TabsTrigger>
                <TabsTrigger value="analysis" className="data-[state=active]:bg-gradient-to-r from-amber-400 to-yellow-300 data-[state=active]:text-black">
                  Analysis
                </TabsTrigger>
                <TabsTrigger value="financials" className="data-[state=active]:bg-gradient-to-r from-amber-400 to-yellow-300 data-[state=active]:text-black">
                  Financials
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-gray-900/50 border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white">Key Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {keyMetrics.map((metric, index) => (
                          <div key={index} className="flex justify-between">
                            <span className="text-gray-400">{metric.label}</span>
                            <span className="text-white font-medium">{metric.value}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-900/50 border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white">Company Info</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <Building className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-400">Sector</p>
                            <p className="text-white">{currentStock.sector}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Users className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-400">Employees</p>
                            <p className="text-white">{currentStock.employees}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Globe className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-400">Website</p>
                            <p className="text-blue-400 hover:underline cursor-pointer">
                              {currentStock.website}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 mb-2">Description</p>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {currentStock.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="news" className="mt-6">
                <Card className="bg-gray-900/50 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white">Latest News</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {news.map((item, index) => (
                        <div key={index} className="border-b border-gray-800 pb-4 last:border-0">
                          <h3 className="text-white font-medium mb-2 hover:text-blue-400 cursor-pointer">
                            {item.title}
                          </h3>
                          <div className="flex items-center space-x-2 text-sm text-gray-400">
                            <span>{item.source}</span>
                            <span>•</span>
                            <span>{item.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analysis" className="mt-6">
                <Card className="bg-gray-900/50 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white">Technical Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <BarChart3 className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-500">Technical analysis coming soon</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="financials" className="mt-6">
                <Card className="bg-gray-900/50 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white">Financial Data</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <DollarSign className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-500">Financial data coming soon</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Trading Panel */}
          <div className="space-y-6">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Trade {currentStock.symbol}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Buy/Sell Toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setTradeSide("buy")}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      tradeSide === "buy"
                        ? "bg-green-600 text-white"
                        : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                    }`}>
                    Spot
                  </button>
                  <button
                    onClick={() => {
                      toast.info('Coming Soon', {duration: 1500});
                    }}
                    className="px-4 py-2 rounded-lg font-medium transition-colors bg-gray-800 text-gray-400 hover:bg-gray-700"
                  >
                    Futures
                  </button>
                </div>

                {/* Order Type */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setOrderType("market")}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      orderType === "market"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                    }`}>
                    Market
                  </button>
                  <button
                    onClick={() => {
                      toast.info('Coming Soon', {duration: 1500});
                    }}
                    // onClick={() => setOrderType("limit")}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      orderType === "limit"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                    }`}>
                    Limit
                  </button>
                </div>

                {/* Converter Style Input */}
                <div className="space-y-4">
                  <div className="relative">
                    <div className="bg-gray-800 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-400">From</span>
                        <span className="text-sm text-gray-400">{fromAsset}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <input
                          type="number"
                          value={fromAmount}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === '' || parseFloat(value) >= 0) {
                              setFromAmount(value);
                            }
                          }}
                          placeholder="0.00"
                          className="flex-1 bg-transparent text-white text-lg font-medium outline-none"
                        />
                        <button
                          onClick={() => {
                            setFromAsset(fromAsset === "USD" ? "STOCK" : "USD")
                            setToAsset(toAsset === "USD" ? "STOCK" : "USD")
                          }}
                          className="w-10 h-10 bg-black border border-gray-600 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors"
                        >
                          <span className="text-white text-xs font-bold">$</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        const tempFromAsset = fromAsset
                        const tempFromAmount = fromAmount
                        setFromAsset(toAsset)
                        setFromAmount(toAmount)
                        setToAsset(tempFromAsset)
                        setToAmount(tempFromAmount)
                        
                        // 根据新的fromAsset值自动设置tradeSide
                        if (toAsset === "STOCK") {
                          setTradeSide("sell") // From STOCK是卖出
                        } else {
                          setTradeSide("buy") // From USD是买入
                        }
                      }}
                      className="w-10 h-10 bg-black border border-gray-600 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors"
                    >
                      <ArrowUpDown className="h-4 w-4 text-white" />
                    </button>
                  </div>

                  <div className="relative">
                    <div className="bg-gray-800 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-400">To</span>
                        <span className="text-sm text-gray-400">{toAsset}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <input
                          type="number"
                          value={toAmount}
                          readOnly
                          placeholder="0.00"
                          className="flex-1 bg-transparent text-white text-lg font-medium outline-none"
                        />
                        <button
                          onClick={() => {
                            setFromAsset(fromAsset === "USD" ? "STOCK" : "USD")
                            setToAsset(toAsset === "USD" ? "STOCK" : "USD")
                          }}
                          className="w-10 h-10 bg-black border border-gray-600 rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors"
                        >
                          <span className="text-white text-xs font-bold">$</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {orderType === "limit" && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Limit Price</label>
                    <input
                      type="number"
                      value={limitPrice}
                      onChange={(e) => setLimitPrice(e.target.value)}
                      placeholder={`$${(currentStock.us_price || 0).toFixed(2)}`}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                )}

                <Button 
                  onClick={handleTrade}
                  disabled={isTrading || !fromAmount || parseFloat(fromAmount) <= 0}
                  className={`w-full ${
                    tradeSide === "buy" 
                      ? "bg-green-600 hover:bg-green-700" 
                      : "bg-red-600 hover:bg-red-700"
                  } text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isTrading ? 'Processing...' : `Spot ${currentStock.symbol}`}
                </Button>

                {/* User Balance and Holdings Info */}
                {isAuthenticated() && (
                  <div className="space-y-2 text-sm">
                    {walletInfo && (
                      <div className="flex justify-between text-gray-400">
                        <span>Available Balance:</span>
                        <span className="text-white">${(walletInfo.balance || 0).toFixed(2)}</span>
                      </div>
                    )}
                    {currentHolding && (
                      <div className="flex justify-between text-gray-400">
                        <span>Current Holdings:</span>
                        <span className="text-white">{currentHolding.quantity} shares</span>
                      </div>
                    )}
                    {portfolioInfo && (
                      <div className="flex justify-between text-gray-400">
                        <span>Portfolio Value:</span>
                        <span className={`${portfolioInfo.totalGainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          ${(portfolioInfo.totalValue || 0).toFixed(2)} ({(portfolioInfo.totalGainLossPercent || 0) >= 0 ? '+' : ''}{(portfolioInfo.totalGainLossPercent || 0).toFixed(2)}%)
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {!isAuthenticated() && (
                  <div className="text-center py-4">
                    <p className="text-gray-400 text-sm mb-2">Please log in to start trading</p>
                    <Button 
                      onClick={() => router.push('/auth/login')}
                      variant="outline" 
                      className="border-gray-700 text-gray-400 hover:text-white bg-transparent"
                    >
                      Log In
                    </Button>
                  </div>
                )}

                <div className="text-xs text-gray-400 text-center">
                  <p>Commission-free trading available</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <FloatingAIChat />

      {/* Trade Confirmation Dialog */}
      {showConfirmDialog && pendingTrade && currentStock && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">
              Confirm Spot Order
            </h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-400">Symbol:</span>
                <span className="text-white font-medium">{pendingTrade.symbol}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Order Type:</span>
                <span className="text-white capitalize">{pendingTrade.orderType}</span>
              </div>
              
              {pendingTrade.quantity && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Quantity:</span>
                  <span className="text-white">{pendingTrade.quantity} shares</span>
                </div>
              )}
              
              {pendingTrade.amount && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Amount:</span>
                  <span className="text-white">${(pendingTrade.amount || 0).toFixed(2)}</span>
                </div>
              )}
              
              {pendingTrade.price && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Limit Price:</span>
                  <span className="text-white">${(pendingTrade.price || 0).toFixed(2)}</span>
                </div>
              )}
              
              {pendingTrade.orderType === 'market' && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Market Price:</span>
                  <span className="text-white">${(currentStock.us_price || 0).toFixed(2)}</span>
                </div>
              )}
              
              <div className="border-t border-gray-700 pt-3">
                <div className="flex justify-between font-semibold">
                  <span className="text-gray-400">Estimated Total:</span>
                  <span className={`${pendingTrade.type === 'buy' ? 'text-red-400' : 'text-green-400'}`}>
                    {pendingTrade.type === 'buy' ? '-' : '+'}${
                      pendingTrade.amount 
                        ? (pendingTrade.amount || 0).toFixed(2)
                        : pendingTrade.quantity && pendingTrade.price
                        ? ((pendingTrade.quantity || 0) * (pendingTrade.price || 0)).toFixed(2)
                        : pendingTrade.quantity && currentStock.us_price
                        ? ((pendingTrade.quantity || 0) * (currentStock.us_price || 0)).toFixed(2)
                        : '0.00'
                    }
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Button
                onClick={cancelTrade}
                variant="outline"
                className="flex-1 border-gray-700 text-gray-400 hover:text-white bg-transparent"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmTrade}
                className={`flex-1 ${
                  pendingTrade.type === 'buy'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                } text-white`}
              >
                Confirm Spot
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}