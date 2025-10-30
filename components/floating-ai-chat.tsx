"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { X, Minimize2, Maximize2, Send, Sparkles, Brain, ExternalLink } from "lucide-react"

interface FloatingAIChatProps {
  stockSymbol: string
  stockName: string
  stockPrice: number | string
  stockChange: number | string
  stockChangePercent: number | string
}

interface Message {
  id: number
  sender: "user" | "ai"
  content: string
  timestamp: string
}

export function FloatingAIChat({
  stockSymbol,
  stockName,
  stockPrice,
  stockChange,
  stockChangePercent,
}: FloatingAIChatProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [hasInitialized, setHasInitialized] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const isWealthPage = stockSymbol === 'WEALTH';
  const isCryptoPage = stockSymbol === 'CRYPTO';
  
  let aiName, aiTitle, aiEmoji, aiPlaceholder;
  
  if (isWealthPage) {
    aiName = "Alice";
    aiTitle = "AI Wealth Manager";
    aiEmoji = "👩‍💼";
    aiPlaceholder = `Ask ${aiName} about your wealth management...`;
  } else if (isCryptoPage) {
    aiName = "Satoshi";
    aiTitle = "AI Crypto Expert";
    aiEmoji = "₿";
    aiPlaceholder = "Ask Satoshi about cryptocurrency...";
  } else {
    aiName = "Dr. James";
    aiTitle = "AI Stock Expert";
    aiEmoji = "🧑‍🎓";
    aiPlaceholder = `Ask ${aiName} about this stock...`;
  }

  // 检查是否为特定股票页面
  const isStockDetailPage = typeof stockPrice === 'number' && typeof stockChange === 'number'
  
  // 获取页面类型的欢迎消息
  const getWelcomeMessages = () => {
    if (stockSymbol === 'MARKET') {
      return [
        "Hi! I'm Dr. James, your AI investment advisor. Welcome to our trading platform! 👋",
        "I'm here to help you navigate the financial markets with confidence. Whether you're a beginner or experienced trader, I can assist you with:",
        "📊 Market analysis and trends\n💡 Investment strategies\n🎯 Risk management\n📈 Portfolio optimization",
        "What would you like to explore today? Feel free to ask me about any stocks, market trends, or investment strategies!"
      ]
    } else if (stockSymbol === 'US-STOCKS') {
      return [
        "Hi! I'm Dr. James, your AI stock expert. I see you're browsing US stocks! 🇺🇸",
        "The US market offers incredible opportunities with companies like Apple, Microsoft, Tesla, and many more.",
        "I can help you with:\n🔍 Stock analysis and recommendations\n📊 Market sector insights\n💰 Entry and exit strategies\n⚖️ Risk assessment",
        "Which US stocks are you interested in? Or would you like me to recommend some based on your investment goals?"
      ]
    } else if (stockSymbol === 'WEALTH') {
      return [
        "Hi! I'm Alice, your AI wealth management advisor. Welcome to our wealth management platform! 💰",
        "I'm here to help you build and optimize your investment portfolio with professional strategies.",
        "I can assist you with:\n📊 Portfolio allocation strategies\n💎 Risk diversification\n📈 Long-term wealth building\n⚖️ Asset rebalancing",
        "What are your investment goals? I can help you create a personalized wealth management strategy!"
      ]
    } else if (stockSymbol === 'CRYPTO') {
      return [
        "Hi! I'm Satoshi, your AI crypto expert. Welcome to the world of cryptocurrency! ₿",
        "I'm here to help you navigate the exciting and dynamic crypto markets with confidence.",
        "I can assist you with:\n₿ Bitcoin and altcoin analysis\n📊 DeFi and blockchain insights\n💰 Crypto trading strategies\n🔒 Security and wallet management",
        "What crypto topics interest you? Feel free to ask about Bitcoin, Ethereum, DeFi, or any other cryptocurrency!"
      ]
    } else {
      return getStockAnalysis()
    }
  }

  // James博士的股票分析消息（仅用于具体股票页面）
  const getStockAnalysis = () => {
    if (!isStockDetailPage) {
      // 为非股票详情页面提供默认消息，避免递归
      return [
        "Hi! I'm Dr. James, your AI investment advisor. 👋",
        "I'm here to help you with investment analysis and market insights.",
        "Feel free to ask me about any stocks, market trends, or investment strategies!"
      ]
    }
    
    const numPrice = stockPrice as number
    const numChange = stockChange as number
    const numChangePercent = stockChangePercent as number
    const isPositive = numChange >= 0
    
    const analysisMessages = [
      `Hi! I'm Dr. James, your AI stock expert. I see you're looking at ${stockName} (${stockSymbol}).`,
      `Current price is $${numPrice.toFixed(2)} with a ${isPositive ? "gain" : "loss"} of ${numChangePercent.toFixed(2)}% today. ${isPositive ? "📈" : "📉"}`,
      getDetailedAnalysis(stockSymbol, isPositive),
      "Would you like me to analyze any specific aspects of this stock? I can help with technical analysis, fundamentals, or market sentiment!",
    ]
    return analysisMessages
  }

  const getDetailedAnalysis = (symbol: string, isPositive: boolean) => {
    const analyses = {
      AAPL: isPositive
        ? "Apple is showing strong momentum! The iPhone ecosystem continues to drive revenue, and their services segment is growing. I'm seeing bullish signals in the technical indicators."
        : "Apple is facing some headwinds today, but the fundamentals remain solid. This could be a good entry point for long-term investors given their strong brand moat.",
      MSFT: isPositive
        ? "Microsoft's cloud business is firing on all cylinders! Azure growth and AI integration are key drivers. The stock looks technically strong with good support levels."
        : "Microsoft is pulling back today, but their AI strategy with OpenAI partnership positions them well. Consider this a buying opportunity for the cloud leader.",
      NVDA: isPositive
        ? "NVIDIA is riding the AI wave perfectly! Data center demand is through the roof. However, watch for volatility - this stock can move fast in both directions."
        : "NVIDIA is cooling off after massive gains. The AI story is intact, but some profit-taking is natural. Look for support around key moving averages.",
      TSLA: isPositive
        ? "Tesla is charging up! EV adoption is accelerating and their energy business is growing. Elon's execution on production targets will be key to watch."
        : "Tesla is facing some turbulence. Competition in EVs is heating up, but their supercharger network and FSD technology remain competitive advantages.",
      GOOGL: isPositive
        ? "Google's search dominance and cloud growth are impressive! Their AI capabilities with Bard and integration across products show strong potential."
        : "Alphabet is under pressure today, possibly from AI competition concerns. But their data moat and advertising business remain incredibly strong.",
      META: isPositive
        ? "Meta is rebounding nicely! Their metaverse investments are showing promise, and advertising revenue is recovering. The efficiency improvements are paying off."
        : "Meta is facing some challenges, but their user base remains massive. The Reality Labs losses are concerning, but their core business is still profitable.",
      AMZN: isPositive
        ? "Amazon's diversification is paying off! AWS continues to dominate cloud, and their logistics network is unmatched. Prime membership growth looks solid."
        : "Amazon is consolidating today. E-commerce growth has slowed, but AWS margins and advertising business provide strong profit drivers.",
      default: isPositive
        ? "This stock is showing positive momentum today! I'm seeing some interesting technical patterns that suggest continued strength."
        : "The stock is under pressure today, but this could present a strategic entry point depending on your investment timeline and risk tolerance.",
    }

    return analyses[symbol as keyof typeof analyses] || analyses.default
  }

  // 初始化聊天
  useEffect(() => {
    if (isOpen && !hasInitialized) {
      const analysisMessages = getWelcomeMessages()
      
      // 逐条显示消息，模拟打字效果
      analysisMessages.forEach((content, index) => {
        setTimeout(
          () => {
            setMessages((prev) => [
              ...prev,
              {
                id: index + 1,
                sender: "ai",
                content,
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              },
            ])
          },
          (index + 1) * 1500,
        ) // 每条消息间隔1.5秒
      })

      setHasInitialized(true)
    }
  }, [isOpen, hasInitialized, stockSymbol])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = () => {
    if (!message.trim()) return

    const newMessage: Message = {
      id: messages.length + 1,
      sender: "user",
      content: message,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages((prev) => [...prev, newMessage])
    setMessage("")

    // 模拟AI回复
    setTimeout(
      () => {
        let aiResponses: string[]

        if (stockSymbol === 'MARKET') {
          aiResponses = [
            "Great question! Based on current market conditions, I'm seeing some interesting opportunities across different sectors...",
            "The market is showing mixed signals today. Let me break down the key factors you should consider...",
            "That's a smart approach to investing! Here's what I recommend based on current market trends...",
            "Excellent timing for this question! The market dynamics are quite fascinating right now...",
            "I'm analyzing real-time data from multiple markets. Here's what stands out to me...",
          ]
        } else if (stockSymbol === 'US-STOCKS') {
          aiResponses = [
            "Great choice focusing on US stocks! The American market offers incredible diversity and growth potential...",
            "I'm seeing some compelling opportunities in the US market right now. Let me share my analysis...",
            "The US stock market is showing interesting patterns. Here's what the data is telling me...",
            "That's exactly the kind of strategic thinking that works well in US markets! Let me elaborate...",
            "US stocks are particularly attractive right now due to several factors. Here's my take...",
          ]
        } else if (stockSymbol === 'WEALTH') {
          aiResponses = [
            "That's a great question! Regarding wealth management, we can explore this from several perspectives...",
            "Based on your investment goals, I recommend considering a diversified portfolio strategy.",
            "In the long term, continuous investment and regular asset rebalancing are key to wealth growth.",
            "Risk management is at the core of wealth management. Let's discuss how to reduce risk through asset allocation.",
            "I'm analyzing your investment portfolio and have found some optimization opportunities.",
          ]
        } else if (stockSymbol === 'CRYPTO') {
          aiResponses = [
            "Excellent question! The crypto market is fascinating and full of opportunities. Let me share my analysis...",
            "Bitcoin and the broader crypto ecosystem are showing interesting patterns. Here's what I'm seeing...",
            "That's a smart approach to crypto investing! The key is understanding blockchain fundamentals and market cycles...",
            "Great timing for this question! The DeFi space is evolving rapidly, and there are some compelling developments...",
            "I'm analyzing on-chain data and market sentiment. The crypto landscape is quite dynamic right now...",
            "Hodling is a time-tested strategy, but let me share some insights about optimal entry and exit points...",
          ]
        } else {
          aiResponses = [
            "Great question! Based on my analysis of the current market conditions and this stock's fundamentals...",
            "I'm seeing some interesting patterns in the technical indicators. Let me break this down for you...",
            "That's a smart observation! Here's what the data is telling us about this opportunity...",
            "Excellent point! From a risk management perspective, I'd recommend considering...",
            "The market sentiment around this stock is quite interesting. Here's my take on the current situation...",
            "Based on my real-time analysis of over 1000 data points, I can see that...",
            "That's exactly the kind of strategic thinking that separates successful investors! Let me elaborate...",
          ]
        }

        const randomResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)]

        const aiMessage: Message = {
          id: messages.length + 2,
          sender: "ai",
          content: randomResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }

        setMessages((prev) => [...prev, aiMessage])
      },
      1000 + Math.random() * 2000,
    )
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // 浮动按钮
  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        {/* 增强的浮动按钮 */}
        <div className="relative">
          <Button
            onClick={() => setIsOpen(true)}
            className="w-20 h-20 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-amber-500 hover:via-yellow-400 hover:to-amber-600 shadow-2xl hover:shadow-3xl transition-all duration-500 animate-pulse border-2 border-white/20 hover:border-white/40 relative z-10"
          >
            <div className="flex flex-col items-center">
              <div className="text-3xl mb-1">{aiEmoji}</div>
              <div className="text-xs font-bold text-white">{aiName}</div>
            </div>
          </Button>
          
          {/* 发光效果 - 添加 pointer-events-none */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 opacity-30 animate-ping pointer-events-none"></div>
          
          {/* 闪烁的AI图标 */}
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-amber-300 to-yellow-400 rounded-full flex items-center justify-center animate-bounce pointer-events-none">
            <Sparkles className="w-4 h-4 text-black" />
          </div>
        </div>
        
        {/* 增强的提示气泡 - 添加 pointer-events-none */}
        <div className="absolute -top-20 -left-32 bg-gradient-to-r from-gray-900 to-gray-800 text-white text-sm px-4 py-3 rounded-xl shadow-2xl animate-bounce border border-amber-400/30 pointer-events-none">
          <div className="flex items-center space-x-3">
            <Brain className="w-5 h-5 text-amber-400 animate-pulse" />
            <div>
              <div className="font-bold text-amber-400">{aiTitle} {aiName}</div>
              <div className="text-xs text-gray-300">Click for professional advice!</div>
            </div>
          </div>
          <div className="absolute bottom-0 left-12 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
        
        {/* 环绕的粒子效果 - 保持 pointer-events-none */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-2 left-2 w-2 h-2 bg-amber-400 rounded-full animate-ping opacity-75"></div>
          <div className="absolute bottom-2 right-2 w-2 h-2 bg-yellow-300 rounded-full animate-ping opacity-75" style={{animationDelay: '0.5s'}}></div>
          <div className="absolute top-2 right-2 w-2 h-2 bg-gray-300 rounded-full animate-ping opacity-75" style={{animationDelay: '1s'}}></div>
          <div className="absolute bottom-2 left-2 w-2 h-2 bg-amber-300 rounded-full animate-ping opacity-75" style={{animationDelay: '1.5s'}}></div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Card
        className={`bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-gray-900/95 border-2 border-amber-400/50 backdrop-blur-md shadow-2xl transition-all duration-300 hover:border-amber-300 ${
          isMinimized ? "w-80 h-16" : "w-96 h-[500px]"
        }`}
        style={{
          boxShadow: '0 0 30px rgba(245, 158, 11, 0.3), 0 0 60px rgba(245, 158, 11, 0.1)'
        }}
      >
        {/* Header */}
        <CardHeader className="p-4 border-b border-amber-400/30 bg-gradient-to-r from-amber-400/10 to-yellow-300/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="text-3xl animate-bounce">{aiEmoji}</div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <div className="text-white font-bold text-lg flex items-center space-x-2">
                  <span>{aiName}</span>
                  <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-green-500/30 text-green-300 text-xs border border-green-500/50 animate-pulse">● Online</Badge>
                  <span className="text-xs text-amber-300 font-medium">{aiTitle}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (stockSymbol === 'CRYPTO') {
                    router.push('/ai-chat?agent=satoshi')
                  } else if (isWealthPage) {
                    router.push('/ai-chat?agent=alice')
                  } else {
                    router.push('/ai-chat?agent=james')
                  }
                }}
                className="text-gray-400 hover:text-amber-400 hover:bg-amber-500/10"
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-red-400 hover:bg-red-500/10"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <CardContent className="p-0 flex flex-col h-[436px]">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-transparent to-gray-900/20">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs px-4 py-3 rounded-xl shadow-lg ${
                      msg.sender === "user"
                        ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-black border border-amber-400/30"
                        : "bg-gradient-to-r from-gray-800 to-gray-700 text-gray-100 border border-amber-400/30"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p className={`text-xs mt-2 ${
                      msg.sender === "user" ? "text-black/70" : "text-amber-300"
                    }`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-amber-400/30 bg-gradient-to-r from-gray-900/50 to-gray-800/50">
              <div className="flex items-center space-x-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={aiPlaceholder}
                  className="bg-gray-800/80 border-amber-400/50 text-white text-sm focus:border-amber-300 focus:ring-amber-400/20"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!message.trim()}
                  size="sm"
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 disabled:opacity-50 shadow-lg text-black"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-2 mt-3">
                {isWealthPage ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage("How to build a balanced investment portfolio?")}
                      className="text-xs border-amber-400/50 text-amber-300 hover:text-white hover:bg-amber-500/20 bg-transparent"
                    >
                      📊 Build Portfolio?
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage("How should I diversify risks?")}
                      className="text-xs border-amber-400/50 text-amber-300 hover:text-white hover:bg-amber-500/20 bg-transparent"
                    >
                      💎 Diversify Risk?
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage("Any good advice for long-term investment?")}
                      className="text-xs border-amber-400/50 text-amber-300 hover:text-white hover:bg-amber-500/20 bg-transparent"
                    >
                      📈 Long-term Advice?
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage("What is the target price for this stock?")}
                      className="text-xs border-amber-400/50 text-amber-300 hover:text-white hover:bg-amber-500/20 bg-transparent"
                    >
                      🎯 Target Price?
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage("Should I buy, sell, or hold?")}
                      className="text-xs border-amber-400/50 text-amber-300 hover:text-white hover:bg-amber-500/20 bg-transparent"
                    >
                      📊 Buy/Sell Advice?
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMessage("What are the main risks?")}
                      className="text-xs border-amber-400/50 text-amber-300 hover:text-white hover:bg-amber-500/20 bg-transparent"
                    >
                      ⚠️ Risk Analysis?
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
