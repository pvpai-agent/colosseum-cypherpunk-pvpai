"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Bot, TrendingUp, Eye, Zap, PieChart, Activity } from "lucide-react"

export default function AIWalletPage() {
  const portfolioData = {
    totalValue: "$156,789.45",
    dayChange: "+$2,456.78",
    dayChangePercent: "+1.59%",
    weekChange: "+8.23%",
    monthChange: "+15.67%",
  }

  const assets = [
    { symbol: "BTC", name: "Bitcoin", amount: "2.45", value: "$106,234.56", change: "+2.34%", allocation: 68 },
    { symbol: "ETH", name: "Ethereum", amount: "15.67", value: "$41,956.78", change: "+1.87%", allocation: 27 },
    { symbol: "USDC", name: "USD Coin", amount: "8,598.12", value: "$8,598.12", change: "+0.01%", allocation: 5 },
  ]

  const aiInsights = [
    {
      type: "opportunity",
      title: "Rebalancing Opportunity",
      description: "Consider taking profits from BTC and diversifying into ETH for better risk-adjusted returns.",
      confidence: 85,
      action: "Rebalance",
    },
    {
      type: "warning",
      title: "Market Volatility Alert",
      description: "High volatility expected in the next 24-48 hours. Consider reducing position sizes.",
      confidence: 92,
      action: "Reduce Risk",
    },
    {
      type: "info",
      title: "Staking Opportunity",
      description: "Your ETH holdings are eligible for staking with 4.5% APY. Earn passive income.",
      confidence: 100,
      action: "Stake ETH",
    },
  ]

  const tradingSignals = [
    { pair: "BTC/USD", signal: "BUY", strength: "Strong", price: "$43,256", target: "$45,000" },
    { pair: "ETH/USD", signal: "HOLD", strength: "Medium", price: "$2,678", target: "$2,800" },
    { pair: "SOL/USD", signal: "SELL", strength: "Weak", price: "$98.45", target: "$95.00" },
  ]

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              AI Wallet Dashboard
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Smart insights and automated portfolio management</p>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <Card className="lg:col-span-2 bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <PieChart className="w-5 h-5 text-cyan-400 mr-2" />
                Portfolio Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="text-3xl font-bold text-white mb-2">{portfolioData.totalValue}</div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      <TrendingUp className="h-4 w-4 text-green-400 mr-1" />
                      <span className="text-green-400 font-semibold">{portfolioData.dayChange}</span>
                      <span className="text-green-400 ml-1">({portfolioData.dayChangePercent})</span>
                    </div>
                    <span className="text-gray-400">Today</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-400">7D Change</div>
                    <div className="text-lg font-semibold text-green-400">{portfolioData.weekChange}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">30D Change</div>
                    <div className="text-lg font-semibold text-green-400">{portfolioData.monthChange}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  {assets.map((asset, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                          {asset.symbol?.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-semibold text-white">{asset.symbol}</div>
                          <div className="text-sm text-gray-400">
                            {asset.amount} {asset.symbol}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-semibold text-white">{asset.value}</div>
                        <div className="text-sm text-green-400">{asset.change}</div>
                      </div>

                      <div className="w-20">
                        <div className="text-sm text-gray-400 mb-1">{asset.allocation}%</div>
                        <Progress value={asset.allocation} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <Bot className="w-5 h-5 text-cyan-400 mr-2" />
                AI Assistant
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
                  <div className="flex items-center mb-2">
                    <Bot className="w-4 h-4 text-cyan-400 mr-2" />
                    <span className="text-sm font-semibold text-cyan-400">AI Recommendation</span>
                  </div>
                  <p className="text-sm text-gray-300">
                    Based on market analysis, consider taking 15% profits from your BTC position and diversifying into
                    ETH for better risk management.
                  </p>
                </div>

                <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white">
                  <Zap className="w-4 h-4 mr-2" />
                  Execute AI Strategy
                </Button>

                <div className="text-center">
                  <div className="text-2xl font-bold text-cyan-400">94%</div>
                  <div className="text-sm text-gray-400">AI Confidence Score</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <Eye className="w-6 h-6 text-cyan-400 mr-2" />
            AI Insights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aiInsights.map((insight, index) => (
              <Card
                key={index}
                className="bg-gray-900/50 border-gray-800 hover:border-cyan-500/50 transition-all duration-300"
              >
                <CardHeader>
                  <CardTitle className="text-lg text-white flex items-center justify-between">
                    {insight.title}
                    <Badge
                      className={`${
                        insight.type === "opportunity"
                          ? "bg-green-500/20 text-green-400"
                          : insight.type === "warning"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {insight.confidence}%
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-400 text-sm mb-4">{insight.description}</p>
                  <Button className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white">
                    {insight.action}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Trading Signals */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-xl text-white flex items-center">
              <Activity className="w-5 h-5 text-cyan-400 mr-2" />
              AI Trading Signals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tradingSignals.map((signal, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {signal.pair.split("/")[0].slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{signal.pair}</div>
                      <div className="text-sm text-gray-400">{signal.price}</div>
                    </div>
                  </div>

                  <div className="text-center">
                    <Badge
                      className={`${
                        signal.signal === "BUY"
                          ? "bg-green-500/20 text-green-400"
                          : signal.signal === "SELL"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-yellow-500/20 text-yellow-400"
                      } mb-1`}
                    >
                      {signal.signal}
                    </Badge>
                    <div className="text-xs text-gray-400">{signal.strength}</div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm text-gray-400">Target</div>
                    <div className="font-semibold text-white">{signal.target}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
