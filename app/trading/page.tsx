"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp, TrendingDown, Globe, Star, Search, ArrowUpDown } from "lucide-react"

export default function TradingPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("us-stocks")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [tradeMode, setTradeMode] = useState("market")
  const [fromAmount, setFromAmount] = useState("0.0")
  const [toAmount, setToAmount] = useState("0.0")

  const usStocksData = [
    {
      rank: 1,
      symbol: "AAPL",
      code: "AAPL.M",
      name: "Apple Inc.",
      price: "$214",
      marketCap: "3.2T",
      volume: "40.27M",
      volatility: "$0.12",
      change: "0.06%",
      changeValue: "+$0.12",
      weekChange: "+2.1%",
      trend: "up",
      logo: "/placeholder.svg?height=32&width=32&text=🍎",
    },
    {
      rank: 2,
      symbol: "AMZN",
      code: "AMZN.M",
      name: "Amazon.Com Inc",
      price: "$231.69",
      marketCap: "2.46T",
      volume: "28.71M",
      volatility: "$0.25",
      change: "0.11%",
      changeValue: "+$0.25",
      weekChange: "+1.8%",
      trend: "up",
      logo: "/placeholder.svg?height=32&width=32&text=📦",
    },
    {
      rank: 3,
      symbol: "DIS",
      code: "DIS.M",
      name: "The Walt Disney Company",
      price: "$121.56",
      marketCap: "218.53B",
      volume: "5.66M",
      volatility: "$0.09",
      change: "0.07%",
      changeValue: "+$0.09",
      weekChange: "+0.5%",
      trend: "up",
      logo: "/placeholder.svg?height=32&width=32&text=🏰",
    },
    {
      rank: 4,
      symbol: "GOOGL",
      code: "GOOGL.M",
      name: "Alphabet Inc. Class A Common Stock",
      price: "$193.12",
      marketCap: "1.12T",
      volume: "39.79M",
      volatility: "-$0.06",
      change: "-0.03%",
      changeValue: "-$0.06",
      weekChange: "-0.2%",
      trend: "down",
      logo: "/placeholder.svg?height=32&width=32&text=🔍",
    },
    {
      rank: 5,
      symbol: "META",
      code: "META.M",
      name: "Meta Platforms, Inc. Class A Common Stock",
      price: "$713.75",
      marketCap: "1.55T",
      volume: "8.27M",
      volatility: "$1.07",
      change: "0.15%",
      changeValue: "+$1.07",
      weekChange: "+3.2%",
      trend: "up",
      logo: "/placeholder.svg?height=32&width=32&text=📘",
    },
    {
      rank: 6,
      symbol: "MSFT",
      code: "MSFT.M",
      name: "Microsoft Corp",
      price: "$513.99",
      marketCap: "3.82T",
      volume: "19.13M",
      volatility: "$0.28",
      change: "0.05%",
      changeValue: "+$0.28",
      weekChange: "+1.1%",
      trend: "up",
      logo: "/placeholder.svg?height=32&width=32&text=🪟",
    },
    {
      rank: 7,
      symbol: "NFLX",
      code: "NFLX.M",
      name: "Netflix Inc",
      price: "$1.18K",
      marketCap: "501.84B",
      volume: "2.63M",
      volatility: "$0.51",
      change: "0.04%",
      changeValue: "+$0.51",
      weekChange: "+0.8%",
      trend: "up",
      logo: "/placeholder.svg?height=32&width=32&text=🎬",
    },
  ]

  const markets = {
    "hk-stocks": {
      title: "HK Stocks",
      icon: Globe,
      data: [
        { symbol: "0700.HK", name: "Tencent Holdings", price: "HK$345.60", change: "+2.34%", trend: "up" },
        { symbol: "9988.HK", name: "Alibaba Group", price: "HK$78.90", change: "-1.23%", trend: "down" },
        { symbol: "1299.HK", name: "AIA Group", price: "HK$67.45", change: "+0.87%", trend: "up" },
        { symbol: "0005.HK", name: "HSBC Holdings", price: "HK$56.78", change: "-0.45%", trend: "down" },
      ],
    },
    "cn-shares": {
      title: "CN A-Shares",
      icon: Globe,
      data: [
        { symbol: "000001.SZ", name: "Ping An Bank", price: "¥12.34", change: "+1.56%", trend: "up" },
        { symbol: "600036.SH", name: "China Merchants Bank", price: "¥45.67", change: "+2.34%", trend: "up" },
        { symbol: "000858.SZ", name: "Wuliangye", price: "¥189.45", change: "-0.78%", trend: "down" },
        { symbol: "600519.SH", name: "Kweichow Moutai", price: "¥1,678.90", change: "+0.45%", trend: "up" },
      ],
    },
    unicorns: {
      title: "Unicorns",
      icon: Star,
      data: [
        { symbol: "STRIPE", name: "Stripe Inc.", price: "$95.00", change: "+5.67%", trend: "up" },
        { symbol: "SPACEX", name: "SpaceX", price: "$112.00", change: "+3.45%", trend: "up" },
        { symbol: "BYTEDANCE", name: "ByteDance", price: "$140.00", change: "-1.23%", trend: "down" },
        { symbol: "OPENAI", name: "OpenAI", price: "$86.00", change: "+8.90%", trend: "up" },
      ],
    },
    polymarket: {
      title: "Polymarket",
      icon: TrendingUp,
      data: [
        { symbol: "PRES2024", name: "2024 US Presidential Election", price: "$0.67", change: "+2.34%", trend: "up" },
        { symbol: "BTC100K", name: "Bitcoin to $100K by 2024", price: "$0.45", change: "+5.67%", trend: "up" },
        { symbol: "AI-AGI", name: "AGI by 2025", price: "$0.23", change: "-1.23%", trend: "down" },
        { symbol: "MARS", name: "Human on Mars by 2030", price: "$0.12", change: "+0.89%", trend: "up" },
      ],
    },
  }

  const handleStockClick = (symbol: string) => {
    router.push(`/trading/stock/${symbol}`)
  }

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200 bg-clip-text text-transparent">
              Global Trading Hub
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Trade across multiple markets with AI-powered insights</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Trading Area */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                <TabsList className="bg-transparent border-b border-gray-800 rounded-none p-0 h-auto">
                  <TabsTrigger
                    value="us-stocks"
                    className="bg-transparent border-b-2 border-transparent data-[state=active]:border-amber-400 data-[state=active]:bg-transparent rounded-none px-4 py-2 text-lg font-semibold"
                  >
                    Stonks100
                  </TabsTrigger>
                  <TabsTrigger
                    value="favorite"
                    className="bg-transparent border-b-2 border-transparent data-[state=active]:border-amber-400 data-[state=active]:bg-transparent rounded-none px-4 py-2 text-lg font-semibold text-gray-400"
                  >
                    Favorite
                  </TabsTrigger>
                  <TabsTrigger
                    value="leverage"
                    className="bg-transparent border-b-2 border-transparent data-[state=active]:border-amber-400 data-[state=active]:bg-transparent rounded-none px-4 py-2 text-lg font-semibold text-gray-400"
                  >
                    杠杆交易
                  </TabsTrigger>
                </TabsList>

                <div className="flex space-x-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search by Name or Co..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-gray-900 border-gray-700 text-white w-64"
                    />
                  </div>
                  <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                    <SelectTrigger className="w-20 bg-gray-900 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="gainers">Gainers</SelectItem>
                      <SelectItem value="losers">Losers</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <TabsContent value="us-stocks" className="mt-0">
                <Card className="bg-gray-900/80 border-gray-700 shadow-2xl">
                  <CardContent className="p-0">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-700 text-sm text-gray-300 font-medium bg-gradient-to-r from-gray-900 to-gray-800">
                      <div className="col-span-1">#</div>
                      <div className="col-span-3">Asset</div>
                      <div className="col-span-1">Codes</div>
                      <div className="col-span-1 flex items-center cursor-pointer hover:text-white">
                        Price <ArrowUpDown className="w-3 h-3 ml-1" />
                      </div>
                      <div className="col-span-1 flex items-center cursor-pointer hover:text-white">
                        MCap <ArrowUpDown className="w-3 h-3 ml-1" />
                      </div>
                      <div className="col-span-1 flex items-center cursor-pointer hover:text-white">
                        Volume <ArrowUpDown className="w-3 h-3 ml-1" />
                      </div>
                      <div className="col-span-1 flex items-center cursor-pointer hover:text-white">
                        24h volatility <ArrowUpDown className="w-3 h-3 ml-1" />
                      </div>
                      <div className="col-span-1 flex items-center cursor-pointer hover:text-white">
                        Change <ArrowUpDown className="w-3 h-3 ml-1" />
                      </div>
                      <div className="col-span-1 flex items-center cursor-pointer hover:text-white">
                        Week <ArrowUpDown className="w-3 h-3 ml-1" />
                      </div>
                    </div>

                    {/* Table Body */}
                    <div className="divide-y divide-gray-800">
                      {usStocksData.map((stock, index) => (
                        <div
                          key={index}
                          className="grid grid-cols-12 gap-4 p-4 hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-yellow-500/10 transition-all duration-300 cursor-pointer border-l-2 border-transparent hover:border-amber-400"
                          onClick={() => handleStockClick(stock.symbol)}
                        >
                          <div className="col-span-1 flex items-center">
                            <button
                              className="text-gray-400 hover:text-amber-400 mr-2 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                // Handle favorite toggle
                              }}
                            >
                              ★
                            </button>
                          </div>
                          <div className="col-span-3 flex items-center space-x-3">
                            <img
                              src={stock.logo || "/placeholder.svg"}
                              alt={`${stock.name} logo`}
                              className="w-8 h-8 rounded-full"
                            />
                            <div>
                              <div className="text-white font-medium">{stock.name}</div>
                              <div className="text-gray-400 text-sm">- MyStronks</div>
                            </div>
                          </div>
                          <div className="col-span-1 flex items-center text-gray-300">{stock.code}</div>
                          <div className="col-span-1 flex items-center text-white font-semibold">{stock.price}</div>
                          <div className="col-span-1 flex items-center text-gray-300">{stock.marketCap}</div>
                          <div className="col-span-1 flex items-center text-gray-300">{stock.volume}</div>
                          <div
                            className={`col-span-1 flex items-center font-medium ${
                              stock.trend === "up" ? "text-green-400" : "text-red-400"
                            }`}
                          >
                            {stock.volatility}
                          </div>
                          <div
                            className={`col-span-1 flex items-center font-medium ${
                              stock.trend === "up" ? "text-green-400" : "text-red-400"
                            }`}
                          >
                            {stock.change}
                          </div>
                          <div
                            className={`col-span-1 flex items-center font-medium ${
                              stock.weekChange.startsWith("+") ? "text-green-400" : "text-red-400"
                            }`}
                          >
                            {stock.weekChange}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="favorite" className="mt-0">
                <Card className="bg-gray-900/80 border-gray-700 shadow-2xl">
                  <CardContent className="p-8 text-center">
                    <div className="text-gray-300 mb-4">No favorite stocks yet</div>
                    <p className="text-gray-400 text-sm">
                      Click the star icon next to any stock to add it to your favorites
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="leverage" className="mt-0">
                <Card className="bg-gray-900/80 border-gray-700 shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-2xl text-amber-400 flex items-center">
                      <TrendingUp className="w-6 h-6 mr-2" />
                      杠杆交易
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="text-center space-y-4">
                      <div className="text-gray-300 text-lg mb-4">
                        通过杠杆交易放大您的投资收益
                      </div>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        杠杆交易允许您使用较少的资金控制更大的头寸，从而放大潜在收益。
                        我们提供最高10倍杠杆，支持做多和做空操作，并提供智能止盈止损功能。
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                        <div className="bg-gray-800/60 rounded-lg p-4 border border-gray-700">
                          <div className="text-amber-400 font-semibold mb-2">🚀 高杠杆</div>
                          <div className="text-gray-300 text-sm">最高10倍杠杆倍数</div>
                        </div>
                        <div className="bg-gray-800/60 rounded-lg p-4 border border-gray-700">
                          <div className="text-amber-400 font-semibold mb-2">🎯 智能止损</div>
                          <div className="text-gray-300 text-sm">自动止盈止损保护</div>
                        </div>
                        <div className="bg-gray-800/60 rounded-lg p-4 border border-gray-700">
                          <div className="text-amber-400 font-semibold mb-2">📊 实时监控</div>
                          <div className="text-gray-300 text-sm">24/7 持仓监控</div>
                        </div>
                      </div>

                      <div className="mt-8">
                        <Button
                          className="bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-black font-semibold shadow-lg transition-all duration-300 px-8 py-3 text-lg"
                          onClick={() => router.push('/trading/leverage')}
                        >
                          开始杠杆交易
                        </Button>
                      </div>
                      
                      <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                        <div className="flex items-start space-x-2">
                          <div className="w-4 h-4 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full flex items-center justify-center mt-0.5">
                            <span className="text-black text-xs font-bold">!</span>
                          </div>
                          <div className="text-sm text-amber-300">
                            <div className="font-medium">风险提示</div>
                            <div className="mt-1 text-amber-200">
                              杠杆交易具有高风险，可能导致快速亏损。请确保您完全理解相关风险后再进行交易。
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Other market tabs remain the same */}
              {Object.entries(markets).map(([key, market]) => (
                <TabsContent key={key} value={key} className="mt-8">
                  <Card className="bg-gray-900/80 border-gray-700 shadow-2xl">
                    <CardHeader>
                      <CardTitle className="text-2xl text-amber-400 flex items-center">
                        <market.icon className="w-6 h-6 mr-2" />
                        {market.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4">
                        {market.data.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-4 bg-gray-800/60 rounded-lg hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-yellow-500/10 transition-all duration-300 cursor-pointer border border-gray-700 hover:border-amber-400/50"
                            onClick={() => handleStockClick(item.symbol)}
                          >
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full flex items-center justify-center text-black font-bold shadow-lg">
                                {item.symbol.slice(0, 2)}
                              </div>
                              <div>
                                <div className="font-semibold text-white">{item.symbol}</div>
                                <div className="text-sm text-gray-400">{item.name}</div>
                              </div>
                            </div>

                            <div className="text-right">
                              <div className="font-semibold text-white text-lg">{item.price}</div>
                              <div className="flex items-center justify-end">
                                {item.trend === "up" ? (
                                  <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                                ) : (
                                  <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                                )}
                                <Badge
                                  variant={item.trend === "up" ? "default" : "destructive"}
                                  className={
                                    item.trend === "up"
                                      ? "bg-green-500/20 text-green-400"
                                      : "bg-red-500/20 text-red-400"
                                  }
                                >
                                  {item.change}
                                </Badge>
                              </div>
                            </div>

                            <Button
                              className="bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-black font-semibold shadow-lg transition-all duration-300"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleStockClick(item.symbol)
                              }}
                            >
                              Trade
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Trading Panel */}
          <div className="lg:col-span-1">
            <Card className="bg-gray-900/90 border-gray-700 sticky top-24 shadow-2xl">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-400">Account Balance</div>
                    <div className="text-2xl font-bold text-white">$0</div>
                    <div className="text-sm text-gray-400">$0 (0%) (24H) ›</div>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" className="border-gray-700 text-gray-400 bg-transparent">
                      ↓ Receive
                    </Button>
                    <Button size="sm" variant="outline" className="border-gray-700 text-gray-400 bg-transparent">
                      ↑ Send
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Trade</h3>

                  {/* Market/Limit Toggle */}
                  <div className="flex bg-gray-800 rounded-lg p-1 mb-4">
                    <button
                      onClick={() => setTradeMode("market")}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${
                        tradeMode === "market" ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-black shadow-lg" : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Market
                    </button>
                    <button
                      onClick={() => setTradeMode("limit")}
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${
                        tradeMode === "limit" ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-black shadow-lg" : "text-gray-400 hover:text-white"
                      }`}
                    >
                      Limit
                    </button>
                  </div>

                  {/* From Section */}
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">From</label>
                    <div className="flex items-center space-x-2 bg-gray-800/80 rounded-lg p-3 border border-gray-700">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-300 rounded-full flex items-center justify-center text-black text-xs font-bold shadow-md">
                          $
                        </div>
                        <span className="text-white font-medium">USD</span>
                      </div>
                      <div className="flex-1 text-right">
                        <input
                          type="text"
                          value={fromAmount}
                          onChange={(e) => setFromAmount(e.target.value)}
                          className="bg-transparent text-white text-right w-full outline-none"
                          placeholder="0.0"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Swap Button */}
                  <div className="flex justify-center py-2">
                    <button className="p-2 bg-gray-800 rounded-full hover:bg-gradient-to-r hover:from-amber-500/20 hover:to-yellow-500/20 transition-all duration-300 border border-gray-700 hover:border-amber-400/50">
                      <ArrowUpDown className="w-4 h-4 text-gray-400 hover:text-amber-400 transition-colors" />
                    </button>
                  </div>

                  {/* To Section */}
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">To</label>
                    <div className="flex items-center space-x-2 bg-gray-800/80 rounded-lg p-3 border border-gray-700">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-gradient-to-r from-gray-400 to-gray-300 rounded-full flex items-center justify-center text-black text-xs font-bold shadow-md">
                          $
                        </div>
                        <span className="text-white font-medium">AAPL.M</span>
                        <button className="text-gray-400 hover:text-amber-400 transition-colors">▼</button>
                      </div>
                      <div className="flex-1 text-right">
                        <input
                          type="text"
                          value={toAmount}
                          onChange={(e) => setToAmount(e.target.value)}
                          className="bg-transparent text-white text-right w-full outline-none"
                          placeholder="0.0"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Warning Message */}
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 shadow-lg">
                    <div className="flex items-start space-x-2">
                      <div className="w-4 h-4 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full flex items-center justify-center mt-0.5 shadow-md">
                        <span className="text-black text-xs font-bold">!</span>
                      </div>
                      <div className="text-sm text-amber-300">
                        <div className="font-medium">Only limit orders are allowed during non-trading hours</div>
                        <div className="mt-1">Market Opening Countdown:</div>
                        <div className="font-mono text-lg text-amber-200">06 : 09 : 01</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
