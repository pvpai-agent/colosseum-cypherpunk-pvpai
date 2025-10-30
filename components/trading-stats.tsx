"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, DollarSign, Activity } from "lucide-react"

export function TradingStats() {
  const stats = [
    {
      title: "Portfolio Value",
      value: "$124,567.89",
      change: "+12.34%",
      trend: "up",
      icon: DollarSign,
      color: "text-green-400",
    },
    {
      title: "Daily P&L",
      value: "+$2,456.78",
      change: "+5.67%",
      trend: "up",
      icon: TrendingUp,
      color: "text-green-400",
    },
    {
      title: "Active Positions",
      value: "23",
      change: "+3",
      trend: "up",
      icon: Activity,
      color: "text-amber-400",
    },
    {
      title: "Win Rate",
      value: "78.5%",
      change: "+2.1%",
      trend: "up",
      icon: TrendingUp,
      color: "text-yellow-300",
    },
  ]

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
            Real-Time Trading Stats
          </span>
        </h2>
        <p className="text-gray-400 text-lg">Track your performance across all markets</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className="bg-gray-900/80 border-gray-700 hover:border-amber-400/50 transition-all duration-300 shadow-xl hover:shadow-2xl"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
              <div className="flex items-center text-sm">
                {stat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                )}
                <span className={stat.trend === "up" ? "text-green-400" : "text-red-400"}>{stat.change}</span>
                <span className="text-gray-500 ml-1">from yesterday</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
