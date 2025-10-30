"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"

export function MarketTrends() {
  const trends = [
    { symbol: "BTC/USD", price: "$43,256.78", change: "+2.34%", trend: "up", volume: "$2.4B" },
    { symbol: "ETH/USD", price: "$2,678.90", change: "+1.87%", trend: "up", volume: "$1.8B" },
    { symbol: "AAPL", price: "$189.45", change: "-0.56%", trend: "down", volume: "$890M" },
    { symbol: "TSLA", price: "$234.67", change: "+3.21%", trend: "up", volume: "$1.2B" },
    { symbol: "NVDA", price: "$456.78", change: "+5.43%", trend: "up", volume: "$2.1B" },
    { symbol: "BABA", price: "$78.90", change: "-1.23%", trend: "down", volume: "$567M" },
  ]

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
            Market Trends
          </span>
        </h2>
        <p className="text-gray-400 text-lg">Live data from global markets</p>
      </div>

      <Card className="bg-gray-900/80 border-gray-700 shadow-2xl">
        <CardHeader>
          <CardTitle className="text-xl text-amber-400">Top Movers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {trends.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-gray-800/60 rounded-lg hover:bg-gradient-to-r hover:from-amber-500/10 hover:to-yellow-500/10 transition-all duration-300 border border-gray-700 hover:border-amber-400/50"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full flex items-center justify-center text-black font-bold text-sm shadow-lg">
                    {item.symbol.split("/")[0].slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{item.symbol}</div>
                    <div className="text-sm text-gray-400">Vol: {item.volume}</div>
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
                      className={item.trend === "up" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}
                    >
                      {item.change}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
