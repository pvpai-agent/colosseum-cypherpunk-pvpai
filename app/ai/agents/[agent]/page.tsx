"use client"

import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, MessageCircle, Star, TrendingUp, Users } from "lucide-react"

export default function AgentProfilePage() {
  const params = useParams()
  const router = useRouter()

  const agentProfiles = {
    alice: {
      avatar: "👱‍♀️",
      name: "Alice",
      role: "USDT Yield Manager",
      description:
        "Earn 18% APY with smart, auto-compounding Stablecoin DeFi strategies. Alice helps you grow your USDT savings with care and precision — your go-to for stable returns.",
      specialties: ["DeFi Yield Farming", "Stablecoin Strategies", "Auto-compounding", "Risk Management"],
      stats: {
        successRate: "94.2%",
        activeUsers: "12.5K",
        totalReturns: "$2.4M",
        avgAPY: "18.5%",
      },
      recentPerformance: [
        { strategy: "Aave USDT Pool", apy: "15.2%", risk: "Low" },
        { strategy: "Curve 3Pool", apy: "12.8%", risk: "Low" },
        { strategy: "Compound USDT", apy: "11.5%", risk: "Very Low" },
      ],
    },
    james: {
      avatar: "🧑‍🎓",
      name: "Dr. James",
      role: "US Stock Investment Expert",
      description:
        "James brings Wall Street insight into your pocket. From AAPL to NVDA, he recommends high-quality U.S. stocks and ETF picks powered by real-time AI analysis — all tailored to your risk profile.",
      specialties: ["US Stock Analysis", "ETF Selection", "Risk Assessment", "Technical Analysis"],
      stats: {
        successRate: "89.7%",
        activeUsers: "8.9K",
        totalReturns: "$5.2M",
        avgReturn: "24.3%",
      },
      recentPerformance: [
        { stock: "NVDA", return: "+45.2%", period: "3M" },
        { stock: "AAPL", return: "+12.8%", period: "3M" },
        { stock: "MSFT", return: "+18.5%", period: "3M" },
      ],
    },
    satoshi: {
      avatar: "🧑‍🚀",
      name: "Satoshi",
      role: "Crypto Alpha Hunter",
      description:
        "Dive into high-conviction trades in BTC and altcoins. Satoshi scans the market 24/7 and offers tactical ideas tailored to your risk appetite.",
      specialties: ["Crypto Trading", "Market Analysis", "Altcoin Research", "Risk Management"],
      stats: {
        successRate: "91.5%",
        activeUsers: "15.2K",
        totalReturns: "$8.7M",
        avgReturn: "156.8%",
      },
      recentPerformance: [
        { coin: "BTC", return: "+23.4%", period: "1M" },
        { coin: "ETH", return: "+18.9%", period: "1M" },
        { coin: "SOL", return: "+67.2%", period: "1M" },
      ],
    },
    rick: {
      avatar: "🎲",
      name: "Rick",
      role: "Prediction Market DJ",
      description:
        "Bet on real-world events using Polymarket — from elections to meme trends. Rick delivers bold takes and probabilities, turning your beliefs into profit.",
      specialties: ["Prediction Markets", "Event Analysis", "Probability Modeling", "Market Psychology"],
      stats: {
        successRate: "87.3%",
        activeUsers: "6.7K",
        totalReturns: "$1.8M",
        avgReturn: "45.6%",
      },
      recentPerformance: [
        { event: "2024 Election", accuracy: "92%", profit: "+34%" },
        { event: "BTC $100K", accuracy: "78%", profit: "+23%" },
        { event: "AI Breakthrough", accuracy: "85%", profit: "+41%" },
      ],
    },
    taylor: {
      avatar: "🐦",
      name: "Taylor",
      role: "Smart Payment Agent",
      description:
        "Send and receive USDT with a single message. Taylor is your smart payment bird — helping you pay friends, tip agents, and track on-chain transfers with ease.",
      specialties: ["Payment Processing", "Transaction Tracking", "Multi-chain Support", "Smart Routing"],
      stats: {
        successRate: "99.1%",
        activeUsers: "22.3K",
        totalVolume: "$45.2M",
        avgFee: "0.1%",
      },
      recentPerformance: [
        { metric: "Transaction Speed", value: "2.3s", improvement: "+15%" },
        { metric: "Fee Optimization", value: "0.08%", improvement: "+20%" },
        { metric: "Success Rate", value: "99.1%", improvement: "+0.3%" },
      ],
    },
  }

  const currentAgent = agentProfiles[params.agent as keyof typeof agentProfiles]

  if (!currentAgent) {
    return (
      <div className="min-h-screen bg-black pt-20 px-4 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Agent Not Found</h1>
          <Button onClick={() => router.push("/ai")} className="bg-gradient-to-r from-cyan-500 to-blue-500">
            Back to AI Hub
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={() => router.push("/ai")} className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to AI Hub
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Agent Profile */}
          <div className="lg:col-span-1">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader className="text-center">
                <div className="text-6xl mb-4">{currentAgent.avatar}</div>
                <CardTitle className="text-2xl text-white">{currentAgent.name}</CardTitle>
                <p className="text-cyan-400 font-medium">{currentAgent.role}</p>
                <Badge className="bg-green-500/20 text-green-400 mt-2">Online</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-300 text-sm leading-relaxed">{currentAgent.description}</p>

                <div className="space-y-2">
                  <h4 className="text-white font-medium">Specialties</h4>
                  <div className="flex flex-wrap gap-2">
                    {currentAgent.specialties.map((specialty, index) => (
                      <Badge key={index} variant="outline" className="border-cyan-500/50 text-cyan-400 text-xs">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-2 pt-4">
                  <Button
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                    onClick={() => router.push(`/ai/chat/${params.agent}`)}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Chat Now
                  </Button>
                  <Button
                    variant="outline"
                    className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 bg-transparent"
                  >
                    <Star className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats and Performance */}
          <div className="lg:col-span-2 space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(currentAgent.stats).map(([key, value], index) => (
                <Card key={index} className="bg-gray-900/50 border-gray-800">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-cyan-400 mb-1">{value}</div>
                    <div className="text-sm text-gray-400 capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Performance Chart */}
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-xl text-white flex items-center">
                  <TrendingUp className="w-5 h-5 text-cyan-400 mr-2" />
                  Recent Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {currentAgent.recentPerformance.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                      <div>
                        <div className="text-white font-medium">{Object.values(item)[0]}</div>
                        <div className="text-sm text-gray-400">
                          {Object.keys(item)[2] && `${Object.keys(item)[2]}: ${Object.values(item)[2]}`}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-green-400 font-semibold">{Object.values(item)[1]}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* User Reviews */}
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-xl text-white flex items-center">
                  <Users className="w-5 h-5 text-cyan-400 mr-2" />
                  User Reviews
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      A
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-white font-medium">Alex M.</span>
                        <div className="flex text-yellow-400">{"★".repeat(5)}</div>
                      </div>
                      <p className="text-gray-300 text-sm">
                        "{currentAgent.name} has been incredible! The returns are exactly as promised and the strategies
                        are well-explained."
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      S
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-white font-medium">Sarah K.</span>
                        <div className="flex text-yellow-400">{"★".repeat(5)}</div>
                      </div>
                      <p className="text-gray-300 text-sm">
                        "Best AI agent I've used. Professional, accurate, and always available when I need help."
                      </p>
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
