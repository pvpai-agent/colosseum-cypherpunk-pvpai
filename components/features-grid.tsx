"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bot, Shield, Globe, PiggyBank, Users, Wallet } from "lucide-react"

export function FeaturesGrid() {
  const features = [
    {
      icon: Bot,
      title: "AI Trading Assistant",
      description: "Advanced AI algorithms analyze market patterns and provide trading signals.",
      color: "from-amber-400 to-yellow-300",
      href: "/ai",
    },
    {
      icon: Globe,
      title: "Global Markets",
      description: "Trade US stocks, HK stocks, CN A-shares, and alternative investments.",
      color: "from-gray-300 to-gray-400",
      href: "/trading",
    },
    {
      icon: PiggyBank,
      title: "Wealth Management",
      description: "Professional portfolio management combining crypto and traditional assets.",
      color: "from-yellow-300 to-amber-400",
      href: "/wealth",
    },
    {
      icon: Wallet,
      title: "Smart Wallet",
      description: "Secure digital wallet with multi-asset support and advanced features.",
      color: "from-amber-300 to-yellow-400",
      href: "/wallet",
    },
    {
      icon: Users,
      title: "Referral System",
      description: "Invite friends and earn rewards with our advanced referral program.",
      color: "from-gray-400 to-gray-300",
      href: "/invite",
    },
    {
      icon: Shield,
      title: "Bank-Grade Security",
      description: "Multi-layer security with cold storage and insurance protection.",
      color: "from-yellow-400 to-amber-300",
      href: "#",
    },
  ]

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          <span className="bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
            Platform Features
          </span>
        </h2>
        <p className="text-gray-400 text-lg">Everything you need for modern investing</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <Card
            key={index}
            className="bg-gray-900/80 border-gray-700 hover:border-amber-400/50 transition-all duration-300 shadow-xl hover:shadow-2xl group"
          >
            <CardHeader>
              <div
                className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-xl text-white">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 mb-4">{feature.description}</p>
              <Button
                variant="outline"
                className="border-amber-400/50 text-amber-400 hover:bg-amber-500/10 w-full bg-transparent transition-all duration-300"
              >
                Learn More
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
