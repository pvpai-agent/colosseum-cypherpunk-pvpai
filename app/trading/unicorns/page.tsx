"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Star } from "lucide-react"

export default function UnicornsPage() {
  const unicornsData = [
    {
      symbol: "STRIPE",
      name: "Stripe Inc.",
      price: "$95.00",
      change: "+5.67%",
      trend: "up",
      valuation: "$95B",
      sector: "FinTech",
    },
    {
      symbol: "SPACEX",
      name: "SpaceX",
      price: "$112.00",
      change: "+3.45%",
      trend: "up",
      valuation: "$180B",
      sector: "Aerospace",
    },
    {
      symbol: "BYTEDANCE",
      name: "ByteDance",
      price: "$140.00",
      change: "-1.23%",
      trend: "down",
      valuation: "$220B",
      sector: "Social Media",
    },
    {
      symbol: "OPENAI",
      name: "OpenAI",
      price: "$86.00",
      change: "+8.90%",
      trend: "up",
      valuation: "$86B",
      sector: "AI",
    },
    {
      symbol: "CANVA",
      name: "Canva",
      price: "$40.00",
      change: "+2.15%",
      trend: "up",
      valuation: "$40B",
      sector: "Design",
    },
    {
      symbol: "KLARNA",
      name: "Klarna",
      price: "$6.70",
      change: "-0.89%",
      trend: "down",
      valuation: "$6.7B",
      sector: "FinTech",
    },
  ]

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Unicorn Investment
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Invest in unicorn companies before they go public</p>
        </div>

        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-2xl text-purple-400 flex items-center">
              <Star className="w-6 h-6 mr-2" />
              Unicorn Companies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {unicornsData.map((company, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                      {company.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{company.name}</div>
                      <div className="text-sm text-gray-400">{company.sector}</div>
                      <div className="text-xs text-gray-500">Valuation: {company.valuation}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-semibold text-white text-lg">{company.price}</div>
                    <div className="flex items-center justify-end">
                      {company.trend === "up" ? (
                        <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                      )}
                      <Badge
                        variant={company.trend === "up" ? "default" : "destructive"}
                        className={
                          company.trend === "up" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                        }
                      >
                        {company.change}
                      </Badge>
                    </div>
                  </div>

                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold">
                    Invest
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
