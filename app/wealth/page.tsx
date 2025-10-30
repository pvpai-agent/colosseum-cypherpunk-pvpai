import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronDown, Shield, DollarSign, TrendingUp } from "lucide-react"
import { FloatingAIChat } from "@/components/floating-ai-chat"

export default function WealthPage() {
  const portfolios = [
    {
      name: "Conservative Growth",
      symbol: "USDe",
      expiry: "25 Sep 2025 (9 days)",
      liquidity: "$102.12M",
      totalTVL: "$3.65B",
      ytLeverage: "83x+",
      fixedAPY: "14.02%",
      allocation: { crypto: 20, stocks: 60, bonds: 20 },
      icon: "💰",
    },
    {
      name: "Balanced Portfolio",
      symbol: "USDe",
      expiry: "27 Nov 2025 (86 days)",
      liquidity: "$5.56M",
      totalTVL: "$14.51M",
      ytLeverage: "38x+",
      fixedAPY: "10.51%",
      allocation: { crypto: 40, stocks: 45, bonds: 15 },
      icon: "💰",
    },
    {
      name: "Aggressive Growth",
      symbol: "USDe",
      expiry: "30 Oct 2025 (51 days)",
      liquidity: "$213.887",
      totalTVL: "$216.51M",
      ytLeverage: "56x+",
      fixedAPY: "10.06%",
      allocation: { crypto: 60, stocks: 35, bonds: 5 },
      icon: "💰",
    },
    {
      name: "Ultra Growth",
      symbol: "USDe",
      expiry: "25 Sep 2025 (114 days)",
      liquidity: "$154.538",
      totalTVL: "$611.597",
      ytLeverage: "74x+",
      fixedAPY: "15.88%",
      allocation: { crypto: 80, stocks: 20, bonds: 0 },
      icon: "💰",
    },
    {
      name: "PVP LP",
      symbol: "PVP LP",
      expiry: "15 Dec 2025 (125 days)",
      liquidity: "$89.24M",
      totalTVL: "$2.18B",
      ytLeverage: "92x+",
      fixedAPY: "18.45%",
      allocation: { crypto: 90, stocks: 10, bonds: 0 },
      icon: "💰",
    },
  ]

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              Wealth Management
            </span>
          </h1>
          <p className="text-gray-400 text-lg">
            Professional portfolio management combining crypto and traditional assets
          </p>
        </div>

        {/* Table Layout */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-lg overflow-hidden mb-12">
          {/* Table Header */}
          <div className="grid grid-cols-3 lg:grid-cols-4 gap-4 p-4 bg-gray-800/50 border-b border-gray-700">
            <div className="flex items-center text-gray-400 text-sm font-medium">
              Market
              <ChevronDown className="w-4 h-4 ml-1" />
            </div>
            <div className="hidden lg:block text-gray-400 text-sm font-medium text-center">
              Liquidity
              <div className="text-xs text-gray-500">Total TVL</div>
            </div>
            <div className="text-gray-400 text-sm font-medium text-center">
              Fixed APY
              <ChevronDown className="w-4 h-4 ml-1 inline" />
            </div>
            <div className="text-gray-400 text-sm font-medium text-center">
              Actions
            </div>
          </div>

          {/* Table Rows */}
          {portfolios.map((portfolio, index) => (
            <div
              key={index}
              className="grid grid-cols-3 lg:grid-cols-4 gap-4 p-4 border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
            >
              {/* Market Column */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-lg">
                  {portfolio.icon}
                </div>
                <div>
                  <div className="text-white font-medium">{portfolio.symbol}</div>
                  <div className="text-gray-400 text-sm">{portfolio.expiry}</div>
                </div>
              </div>

              {/* Liquidity Column (Hidden on mobile) */}
              <div className="hidden lg:block text-center">
                <div className="text-white font-medium">{portfolio.liquidity}</div>
                <div className="text-gray-400 text-sm">{portfolio.totalTVL}</div>
              </div>

              {/* Fixed APY Column */}
              <div className="text-center">
                <div className="text-green-400 font-medium">{portfolio.fixedAPY}</div>
              </div>

              {/* Actions Column */}
              <div className="flex items-center justify-center space-x-2">
                <Button size="sm" className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black font-semibold hidden lg:block">
                  Invest Now
                </Button>
                <Button size="sm" className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold hidden lg:block">
                  Talk with Alice
                </Button>
                <div className="lg:hidden flex flex-col space-y-1">
                  <Button size="sm" className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black font-semibold text-xs">
                    Invest
                  </Button>
                  <Button size="sm" className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold text-xs">
                    Alice
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-white flex items-center">
                <Shield className="w-5 h-5 text-green-400 mr-2" />
                Insurance Protected
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">Your investments are protected up to $500K with our insurance coverage.</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-white flex items-center">
                <DollarSign className="w-5 h-5 text-green-400 mr-2" />
                Low Fees
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">Management fees starting from 0.25% annually with no hidden costs.</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-white flex items-center">
                <TrendingUp className="w-5 h-5 text-green-400 mr-2" />
                AI Rebalancing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">Automatic portfolio rebalancing powered by advanced AI algorithms.</p>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <FloatingAIChat
        stockSymbol="WEALTH"
        stockName="Wealth Management"
        stockPrice="--"
        stockChange="--"
        stockChangePercent="--"
      />
    </div>
  )
}
