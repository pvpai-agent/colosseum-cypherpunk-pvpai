"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ArrowRight, Send } from "lucide-react"
import Image from "next/image"
import { toast } from "sonner"

interface AIContact {
  id: string;
  avatar: string;
  name: string;
  role: string;
  description: string;
  lastMessage: string;
  timestamp: string;
}

interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: string;
}

export default function AIPage() {
  const router = useRouter()
  const [selectedContact, setSelectedContact] = useState<string>('')
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [chatHistory, setChatHistory] = useState<Record<string, ChatMessage[]>>({
    alice: [
      {
        id: '1',
        content: 'Hello! I\'m Alice, your USDT yield management expert. I can help you achieve stable 18% APY returns through professional investment strategies. How can I assist you today?',
        sender: 'ai',
        timestamp: new Date().toISOString()
      }
    ],
    james: [
      {
        id: '1',
        content: 'Hello! I\'m Dr. James, your US stock investment expert. I specialize in analyzing market trends and identifying high-potential investment opportunities. What would you like to know about the US stock market?',
        sender: 'ai',
        timestamp: new Date().toISOString()
      }
    ],
    satoshi: [
      {
        id: '1',
        content: 'Hello! I\'m Satoshi, your cryptocurrency hunter. I focus on discovering emerging crypto opportunities and managing digital asset portfolios. Ready to explore the crypto market together?',
        sender: 'ai',
        timestamp: new Date().toISOString()
      }
    ],
    rick: [
      {
        id: '1',
        content: 'Hello! I\'m Rick, your risk management expert. I help you build secure investment portfolios and protect your assets. Let\'s discuss how to safeguard your investments.',
        sender: 'ai',
        timestamp: new Date().toISOString()
      }
    ],
    taylor: [
      {
        id: '1',
        content: 'Hello! I\'m Taylor, your market analyst. I provide comprehensive market insights and trend analysis to help you make informed investment decisions. What market data interests you?',
        sender: 'ai',
        timestamp: new Date().toISOString()
      }
    ]
  })
  const [isDeepThinkSelected, setIsDeepThinkSelected] = useState(false)
  const [isSearchSelected, setIsSearchSelected] = useState(false)
  const [aliceInput, setAliceInput] = useState('')
  const chatEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)


  const getAgentRoute = (agentName: string) => {
    const routeMap: { [key: string]: string } = {
      Alice: "alice",
      "Dr. James": "james",
      Satoshi: "satoshi",
      Rick: "rick",
      Taylor: "taylor",
    }
    return routeMap[agentName] || agentName.toLowerCase()
  }

  const handleJamesSend = () => {
    if (!aliceInput.trim()) return
    
    const messageToSend = aliceInput
    
    // Clear input
    setAliceInput('')
    
    // Navigate to ai-chat page with agent and message parameters
    const encodedMessage = encodeURIComponent(messageToSend)
    router.push(`/ai-chat?agent=james&message=${encodedMessage}`)
  }

  const aiAgents = [
    {
      avatar: "🧑‍🎓",
      name: "Dr. James",
      role: "US Stock Investment Expert",
      description: "Wall Street-level US stock analysis covering the entire market",
      apy: "Diverse Strategies",
      specialty: "US Stock Analysis",
    },
    {
      avatar: "👱‍♀️",
      name: "Alice",
      role: "USDT Yield Management Expert",
      description: "18% APY stablecoin yield with smart DeFi reinvestment strategies",
      apy: "18% APY",
      specialty: "DeFi Expert",
    },
    {
      avatar: "🧑‍🚀",
      name: "Satoshi",
      role: "Cryptocurrency Hunter",
      description: "24/7 market scanning to capture high-probability trading opportunities",
      apy: "High Returns",
      specialty: "Crypto Trading",
    },
  ]

  const aiContacts: AIContact[] = [
    {
      id: 'alice',
      avatar: '👱‍♀️',
      name: 'Alice',
      role: 'USDT Yield Management Expert',
      description: '18% APY stablecoin yield expert',
      lastMessage: 'Hello! I\'m Alice, your USDT yield management expert...',
      timestamp: 'Just now'
    },
    {
      id: 'james',
      avatar: '🧑‍🎓',
      name: 'Dr. James',
      role: 'US Stock Investment Expert',
      description: 'Wall Street-level US stock analysis',
      lastMessage: 'Hello! I\'m Dr. James, US stock investment expert...',
      timestamp: '2 minutes ago'
    },
    {
      id: 'satoshi',
      avatar: '🧑‍🚀',
      name: 'Satoshi',
      role: 'Cryptocurrency Hunter',
      description: '24/7 market opportunity scanning',
      lastMessage: 'Hello! I\'m Satoshi, cryptocurrency hunter...',
      timestamp: '5 minutes ago'
    },
    {
      id: 'rick',
      avatar: '🛡️',
      name: 'Rick',
      role: 'Risk Management Expert',
      description: 'Professional risk control strategies',
      lastMessage: 'Hello! I\'m Rick, risk management expert...',
      timestamp: '10 minutes ago'
    },
    {
      id: 'taylor',
      avatar: '📊',
      name: 'Taylor',
      role: 'Market Analyst',
      description: 'In-depth market trend analysis',
      lastMessage: 'Hello! I\'m Taylor, market analyst...',
      timestamp: '15 minutes ago'
    }
  ]



  // Scroll to bottom of chat
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chatHistory, selectedContact])

  // Send message
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString()
    }

    // Add user message to chat history
    setChatHistory(prev => ({
      ...prev,
      [selectedContact]: [...(prev[selectedContact] || []), userMessage]
    }))

    const messageToSend = inputMessage
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageToSend,
          contactId: selectedContact
        })
      })

      if (!response.ok) {
        throw new Error('Failed to get AI response')
      }

      const data = await response.json()
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: data.message,
        sender: 'ai',
        timestamp: data.timestamp
      }

      // Add AI reply to chat history
      setChatHistory(prev => ({
        ...prev,
        [selectedContact]: [...(prev[selectedContact] || []), aiMessage]
      }))
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, there was an error sending your message. Please try again later.',
        sender: 'ai',
        timestamp: new Date().toISOString()
      }
      setChatHistory(prev => ({
        ...prev,
        [selectedContact]: [...(prev[selectedContact] || []), errorMessage]
      }))
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Enter key to send
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Format time
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
  }

  return (
    <div className="min-h-screen bg-white text-black" style={{ fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif' }}>

      <div className="max-w-6xl mx-auto px-8 py-12" style={{paddingTop: '100px'}}>
        {/* Hero Section */}
        <div className="text-center mb-16">
          {/* Main Title Section - Based on Figma 1_764 */}
          <div className="flex flex-col items-center mb-12" style={{ paddingTop: '20px', margin: '0 auto' }}>
            {/* Desktop Layout */}
            <div className="hidden lg:flex items-center" style={{ marginLeft: '-185px', width: '615px' }}>
              <p className="text-center" style={{
                flexShrink: 0,
                width: '301px',
                lineHeight: '40px',
                letterSpacing: '0',
                color: '#000000',
                fontFamily: 'Montserrat, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                fontSize: '36px',
                fontWeight: '300'
              }}>
                Democratizing <br />
                Wealth with&nbsp;
              </p>
              <p className="text-center" style={{
                flexShrink: 0,
                margin: '0px 0px 0px -21px',
                width: '360px',
                lineHeight: '60px',
                letterSpacing: '-1.5px',
                color: '#000000',
                fontFamily: 'Montserrat, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                fontSize: '90px',
                fontWeight: '300'
              }}>
                PVPAI
              </p>
            </div>
            
            {/* Mobile Layout */}
            <div className="lg:hidden text-center">
              <p className="text-2xl md:text-3xl font-light mb-2" style={{
                color: '#000000',
                fontFamily: 'Montserrat, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                lineHeight: '1.2'
              }}>
                Democratizing <br />
                Wealth with
              </p>
              <p className="text-5xl md:text-6xl font-light" style={{
                color: '#000000',
                fontFamily: 'Montserrat, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                letterSpacing: '-1.5px',
                lineHeight: '1.1'
              }}>
                PVPAI
              </p>
            </div>
            
            {/* Subtitle - Based on Figma 1_768 */}
            <p className="mt-5" style={{
              width: '880px',
              height: '32px',
              textAlign: 'right',
              lineHeight: '32px',
              letterSpacing: '0',
              color: '#4b5563',
              fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
              fontSize: '24px',
              fontWeight: '300',
              margin: '0 auto'
            }}>
              Your Personal Wall Street AI Team — On-Chain
            </p>
          </div>
          
          {/* Alice Chat Interface Card - Based on Figma 1_770 */}
          <div className="flex justify-center mb-16">
            <div 
              className="bg-white border border-gray-300 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
              style={{
                width: '896px',
                height: '235px',
                padding: '32px 32px 18px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                boxShadow: '0px 4px 4px 0px rgba(0, 0, 0, 0.3)'
              }}
            >
              {/* Header Section */}
              <div className="flex items-start" style={{ width: '830px' }}>
                {/* Alice Avatar */}
                <div 
                  className="flex items-center justify-center rounded-full flex-shrink-0"
                  style={{
                    background: '#e0f900',
                    width: '48px',
                    height: '48px'
                  }}
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                </div>
                
                {/* Text Content */}
                <div className="flex flex-col items-start" style={{ paddingLeft: '16px', rowGap: '4px' }}>
                  <p 
                    className="flex-shrink-0 self-stretch"
                    style={{
                      lineHeight: '24px',
                      letterSpacing: '0',
                      color: '#000000',
                      fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                      fontSize: '16px'
                    }}
                  >
                    Hi, I'm James.
                  </p>
                  <p 
                    className="flex-shrink-0 self-stretch"
                    style={{
                      lineHeight: '24px',
                      letterSpacing: '0',
                      color: '#4b5563',
                      fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                      fontSize: '16px'
                    }}
                  >
                    How can I help you today?
                  </p>
                </div>
              </div>
              
              {/* Input Area */}
              <div 
                className="flex flex-col items-start border border-gray-300 rounded-lg"
                style={{
                  marginTop: '24px',
                  width: '830px'
                }}
              >
                <div 
                  className="flex flex-col flex-shrink-0 items-start self-stretch rounded-lg bg-white overflow-hidden"
                  style={{ padding: '18px 16px' }}
                >
                  <input
                    type="text"
                    value={aliceInput}
                    onChange={(e) => setAliceInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && aliceInput.trim()) {
                        handleJamesSend()
                      }
                    }}
                    placeholder="Message James"
                    className="flex-shrink-0 self-stretch bg-transparent outline-none"
                    style={{
                      letterSpacing: '0',
                      color: '#9ca3af',
                      fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                      fontSize: '16px'
                    }}
                  />
                </div>
              </div>
              
              {/* Bottom Section */}
              <div 
                className="flex items-center self-stretch justify-between"
                style={{
                  margin: '16px 339px 0px 1px',
                  minWidth: '491px'
                }}
              >
                <button 
                  onClick={() => window.location.href = '/ai-chat'}
                  className="flex-shrink-0 transition-colors hover:text-gray-800"
                  style={{
                    lineHeight: '20px',
                    letterSpacing: '0',
                    color: '#6b7280',
                    fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                    fontSize: '14px'
                  }}
                >
                  Chat History
                </button>
                
                <div 
                  className="flex flex-col flex-shrink-0 items-start border border-gray-400 rounded-full overflow-hidden cursor-pointer hover:bg-gray-50 transition-colors"
                  style={{
                    paddingRight: '6px',
                    paddingLeft: '6px',
                    width:'477px',
                    marginLeft: '10px',
                  }}
                  onClick={() => {
                    setAliceInput("Please open a 10× leveraged long position on $NVDA with 200 USD.")
                  }}
                >
                  <p 
                    className="flex flex-shrink-0 items-center justify-center"
                    style={{
                      width: '467px',
                      height: '33px',
                      lineHeight: '20px',
                      letterSpacing: '0',
                      color: '#6b7280',
                      fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                      fontSize: '14px'
                    }}
                  >
                    Please open a 10× leveraged long position on $NVDA with 200 USD.
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* AI Agent Selection */}
          <div className="flex justify-center">
            <div 
              className="flex justify-center"
              style={{
                width: '1155px',
                height: '339px',
                columnGap: '32px'
              }}
            >
              {aiAgents.map((agent) => (
                <div
                  key={agent.name}
                  className="flex flex-col items-start bg-white hover:shadow-lg transition-all duration-300 group flex-shrink-0"
                  style={{
                    width: '363px',
                    height: '339px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '31px',
                    rowGap: '23px'
                  }}
                >
                  {/* Header with Avatar and Name */}
                  <div className="flex items-center self-stretch" style={{ marginRight: '1px' }}>
                    <div 
                      className="flex items-center justify-center flex-shrink-0"
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '9999px',
                        background: '#e5e7eb'
                      }}
                    >
                      <div style={{ width: '24px', height: '24px', fontSize: '24px' }}>
                        {agent.avatar}
                      </div>
                    </div>
                    <div className="flex flex-col items-start flex-shrink-0" style={{ paddingLeft: '12px' }}>
                      <p 
                        className="flex-shrink-0 self-stretch"
                        style={{
                          lineHeight: '28px',
                          letterSpacing: '0',
                          color: '#000000',
                          fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                          fontSize: '20px',
                          fontWeight: '700'
                        }}
                      >
                        {agent.name}
                      </p>
                      <p 
                        className="flex-shrink-0 self-stretch"
                        style={{
                          lineHeight: '20px',
                          letterSpacing: '0',
                          color: '#4b5563',
                          fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                          fontSize: '14px'
                        }}
                      >
                        {agent.role}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="flex flex-col items-start flex-shrink-0 self-stretch" style={{ marginRight: '1px', paddingBottom: '1px' }}>
                    <p 
                      className="flex-shrink-0 self-stretch"
                      style={{
                        width: '297px',
                        lineHeight: '26px',
                        letterSpacing: '0',
                        color: '#374151',
                        fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                        fontSize: '16px'
                      }}
                    >
                      {agent.description}
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center flex-shrink-0 self-stretch justify-between" style={{ marginRight: '1px', paddingTop: '1px', paddingRight: '1px' }}>
                    <div 
                      className="inline-flex flex-col items-start flex-shrink-0"
                      style={{
                        borderRadius: '4px',
                        background: '#f3f4f6',
                        padding: '4px 12px'
                      }}
                    >
                      <p 
                        className="flex-shrink-0"
                        style={{
                          lineHeight: '24px',
                          letterSpacing: '0',
                          color: '#000000',
                          fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                          fontSize: '16px'
                        }}
                      >
                        {agent.apy}
                      </p>
                    </div>
                    <div 
                      className="inline-flex flex-col items-start flex-shrink-0"
                      style={{
                        borderRadius: '4px',
                        background: '#f3f4f6',
                        padding: '6px 12px'
                      }}
                    >
                      <p 
                        className="flex-shrink-0"
                        style={{
                          lineHeight: '20px',
                          letterSpacing: '0',
                          color: '#000000',
                          fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                          fontSize: '14px'
                        }}
                      >
                        {agent.specialty}
                      </p>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-start flex-shrink-0 self-stretch" style={{ columnGap: '12px', marginRight: '1px', paddingTop: '1px' }}>
                    <div 
                      className="inline-flex flex-col items-center justify-center flex-shrink-0 cursor-pointer hover:bg-gray-800 transition-colors"
                      style={{
                        borderRadius: '6px',
                        background: '#000000',
                        padding: '22px 29px 23px'
                      }}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (agent.name === 'Alice' || agent.name === 'Satoshi') {
                          toast.info('Coming Soon', {duration: 1500})
                        } else {
                          const agentId = getAgentRoute(agent.name)
                          router.push(`/ai-chat?agent=${agentId}`)
                        }
                      }}
                    >
                      <p 
                        className="flex-shrink-0"
                        style={{
                          lineHeight: '20px',
                          letterSpacing: '0',
                          color: '#ffffff',
                          fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                          fontSize: '14px'
                        }}
                      >
                        Start Chat →
                      </p>
                    </div>
                    <div 
                      className="inline-flex flex-col items-center justify-center flex-shrink-0 cursor-pointer hover:bg-gray-50 transition-colors"
                      style={{
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        background: '#e0f900',
                        padding: '12px 22px'
                      }}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        if (agent.name === 'Alice' || agent.name === 'Satoshi' || agent.name === 'Dr. James') {
                          toast.info('Coming Soon', {duration: 1500})
                        }
                      }}
                    >
                      <p 
                        className="flex-shrink-0 text-center"
                        style={{
                          width: '97px',
                          lineHeight: '20px',
                          letterSpacing: '0',
                          color: '#000000',
                          fontFamily: '"Microsoft YaHei UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif',
                          fontSize: '14px'
                        }}
                      >
                        {agent.name === 'Alice' ? 'Start Investing' : 'Start Trading'}<br />→
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>









      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 mt-16">
        <div className="text-center text-gray-600">
          <p>&copy; 2024 PVPAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
