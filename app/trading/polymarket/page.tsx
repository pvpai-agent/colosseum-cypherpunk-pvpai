"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Target } from "lucide-react"

export default function PolymarketPage() {
  const polymarketData = [
    {
      symbol: "PRES2024",
      name: "2024 US Presidential Election",
      price: "$0.67",
      change: "+2.34%",
      trend: "up",
      volume: "$2.4M",
      probability: "67%",
      category: "Politics",
    },
    {
      symbol: "BTC100K",
      name: "Bitcoin to $100K by 2024",
      price: "$0.45",
      change: "+5.67%",
      trend: "up",
      volume: "$1.8M",
      probability: "45%",
      category: "Crypto",
    },
    {
      symbol: "AI-AGI",
      name: "AGI by 2025",
      price: "$0.23",
      change: "-1.23%",
      trend: "down",
      volume: "$890K",
      probability: "23%",
      category: "Technology",
    },
    {
      symbol: "MARS",
      name: "Human on Mars by 2030",
      price: "$0.12",
      change: "+0.89%",
      trend: "up",
      volume: "$567K",
      probability: "12%",
      category: "Space",
    },
    {
      symbol: "CLIMATE",
      name: "Global temp rise <1.5°C by 2030",
      price: "$0.08",
      change: "-2.15%",
      trend: "down",
      volume: "$1.2M",
      probability: "8%",
      category: "Climate",
    },
    {
      symbol: "RECESSION",
      name: "US Recession in 2024",
      price: "$0.35",
      change: "+1.45%",
      trend: "up",
      volume: "$3.1M",
      probability: "35%",
      category: "Economics",
    },
  ]

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              Polymarket Prediction Markets
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Trade on the outcome of real-world events</p>
        </div>

        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl text-green-400 flex items-center">
              <Target className="w-6 h-6 mr-2" />
              Prediction Markets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {polymarketData.map((market, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                      {market.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{market.name}</div>
                      <div className="text-sm text-gray-400">{market.category}</div>
                      <div className="text-xs text-gray-500">Volume: {market.volume}</div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-sm text-gray-400 mb-1">Probability</div>
                    <div className="text-lg font-bold text-green-400">{market.probability}</div>
                  </div>

                  <div className="text-right">
                    <div className="font-semibold text-white text-lg">{market.price}</div>
                    <div className="flex items-center justify-end">
                      {market.trend === "up" ? (
                        <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                      )}
                      <Badge
                        variant={market.trend === "up" ? "default" : "destructive"}
                        className={
                          market.trend === "up" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                        }
                      >
                        {market.change}
                      </Badge>
                    </div>
                  </div>

                  <Button className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold">
                    Trade
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
