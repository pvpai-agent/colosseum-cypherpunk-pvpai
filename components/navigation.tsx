"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Menu,
  X,
  Zap,
  TrendingUp,
  Wallet,
  Users,
  Bot,
  PiggyBank,
  LogOut,
  Settings,
  User,
  ChevronDown,
  DollarSign,
  Star,
  Globe,
  Coins,
  Clock,
  BarChart3,
  Activity,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"

interface NavItem {
  href: string
  label: string
  icon: any
  requireAuth?: boolean
  subItems?: NavItem[]
}

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuth()
  const router = useRouter()


  const navItems: NavItem[] = [
    { href: "https://pvpai.ai", label: "Home", icon: Zap },
    {
      href: "/",
      label: "AI",
      icon: Bot,
      subItems: [
        { href: "/", label: "AI Assistant", icon: Bot },
        { href: "/ai-chat?agent=james", label: "Dr. James", icon: User },
        { href: "/ai-chat?agent=alice", label: "Alice", icon: User },
        { href: "/ai-chat?agent=satoshi", label: "Satoshi", icon: User },
        { href: "/ai-chat?agent=rick", label: "Rick", icon: User },
        { href: "/ai-chat?agent=taylor", label: "Taylor", icon: User },
      ],
    },
    {
      href: "/trading",
      label: "Trading",
      icon: TrendingUp,
      subItems: [
        { href: "/trading/us-stocks", label: "US Stocks", icon: DollarSign },
        { href: "/trading/hk-stocks", label: "HK Stocks", icon: Globe },
        { href: "/trading/crypto", label: "Crypto", icon: Coins },
        { href: "/trading/cn-stocks", label: "CN Stocks", icon: Globe },
        { href: "/trading/unicorns", label: "Unicorns", icon: Star },
        { href: "/trading/polymarket", label: "Polymarket", icon: TrendingUp },
        { href: "/funding-rate", label: "Funding Rate", icon: Clock, requireAuth: true },
        { href: "/funding-rate/positions", label: "Position Rates", icon: BarChart3, requireAuth: true },
        { href: "/funding-rate/monitor", label: "Rate Monitor", icon: Activity, requireAuth: true },
      ],
    },
    { href: "/wealth", label: "Wealth", icon: PiggyBank },
    { href: "/invite", label: "Invite", icon: Users },
    {
      href: "/wallet",
      label: "My Wallet",
      icon: Wallet,
      requireAuth: true,
      subItems: [
        { href: "/wallet", label: "Wallet Overview", icon: Wallet, requireAuth: true },
        { href: "/earn", label: "Earn", icon: Coins, requireAuth: true },
      ],
    },
  ]

  const handleNavClick = (href: string, requireAuth?: boolean) => {
    if (requireAuth && !user) {
      router.push("/auth/login")
      return
    }

    const comingSoonPages = [
      '/earn',
      '/wealth',
      '/trading/us-stocks',
      '/trading/hk-stocks',
      '/trading/crypto',
      '/trading/cn-stocks',
      '/trading/unicorns',
      '/trading/polymarket',
      '/ai-chat?agent=alice',
      '/ai-chat?agent=satoshi',
      '/ai-chat?agent=rick',
      '/ai-chat?agent=taylor'
    ]
    
    if (comingSoonPages.includes(href)) {
      toast.info('Coming Soon', {duration: 1500})
      return
    }
     
    // 检查是否为外部链接，在新页签中打开
    if (href.startsWith('http')) {
      window.open(href, '_blank')
    } else {
      router.push(href)
    }
    setIsOpen(false)
  }

  const handleLogout = () => {
    logout()
    router.push("/ai")
  }

  return (
    <>
      <nav className="fixed top-0 w-full z-50 bg-white border-b border-black shadow-2xl" style={{height: '65px'}}>
        <div className="max-w-7xl mx-auto px-4 md:px-26">
          <div className="flex justify-between items-center h-16">
            <div 
              onClick={() => window.open('https://pvpai.ai', '_blank')}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <div className="relative w-8 h-8 rounded-md overflow-hidden">
                {/* Main background */}
                <div className="absolute top-0 left-0 w-8 h-8 bg-black"></div>
                
                {/* Top section vectors */}
                <div className="absolute top-[7px] left-[7px] w-[17px] h-[17px]">
                  <div className="absolute top-[1px] left-[4px] w-[9px] h-[4px] bg-[#e0f900]"></div>
                  <div className="absolute top-[1px] left-[9px] w-[4px] h-[7px] bg-[#e0f900]"></div>
                  <div className="absolute top-[5px] left-[10px] w-[7px] h-[3px] bg-[#e0f900]"></div>
                </div>
                
                {/* Left side vector */}
                <div className="absolute top-[8px] left-[7px] w-[4px] h-[7px] bg-[#e0f900]"></div>
                
                {/* Bottom section vectors */}
                <div className="absolute top-[17px] left-[21px] w-[4px] h-[7px] bg-[#e0f900] rotate-180"></div>
                <div className="absolute top-[20px] left-[12px] w-[9px] h-[4px] bg-[#e0f900] rotate-180"></div>
                <div className="absolute top-[17px] left-[12px] w-[4px] h-[7px] bg-[#e0f900] rotate-180"></div>
                <div className="absolute top-[17px] left-[7px] w-[7px] h-[3px] bg-[#e0f900] rotate-180"></div>
              </div>
               <img 
                src="/pvpai-logo.png" 
                alt="PVPAI Logo" 
                className="w-14 h-14 rounded-md object-contain"
              />
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) =>
                item.subItems ? (
                  <DropdownMenu key={item.href}>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center space-x-1 text-black hover:text-gray-600 transition-all duration-300" style={{fontSize: '14px'}}>
                        <item.icon className="w-4 h-4" style={{width: '16px', height: '16px'}} />
                        <span>{item.label}</span>
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white border-gray-200 shadow-2xl">
                      {item.subItems.map((subItem) => (
                        <DropdownMenuItem
                          key={subItem.href}
                          className="text-black hover:!text-white hover:!bg-black transition-all duration-300 cursor-pointer"
                          onClick={() => handleNavClick(subItem.href, subItem.requireAuth)}
                        >
                          <subItem.icon className="mr-2 h-4 w-4" />
                          <span>{subItem.label}</span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <button
                    key={item.href}
                    onClick={() => handleNavClick(item.href, item.requireAuth)}
                    className="flex items-center space-x-1 text-black hover:text-gray-600 transition-all duration-300" style={{fontSize: '14px'}}
                  >
                    <item.icon className="w-4 h-4" style={{width: '16px', height: '16px'}} />
                    <span>{item.label}</span>
                  </button>
                ),
              )}

              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={"/2UQMAMmk_400x400.png"} alt={user.username} />
                        <AvatarFallback className="bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-bold">
                          {user.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-white border-gray-200 shadow-2xl" align="end" forceMount>
                    <div className="flex items-center justify-start gap-2 p-2">
                      <div className="flex flex-col space-y-1 leading-none">
                        <p className="font-medium text-black">{user.username}</p>
                        {user.email && <p className="w-[200px] truncate text-sm text-gray-600">{user.email}</p>}
                      </div>
                    </div>
                    <DropdownMenuSeparator className="bg-gray-200" />
                    <DropdownMenuItem className="text-black hover:!text-white hover:!bg-black transition-all duration-300 cursor-pointer" onClick={(e) => { e.preventDefault(); toast.info('Coming Soon', {duration: 1500}); }}>
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-black hover:!text-white hover:!bg-black transition-all duration-300 cursor-pointer" onClick={(e) => { e.preventDefault(); toast.info('Coming Soon', {duration: 1500}); }}>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-200" />
                    <DropdownMenuItem className="text-black hover:!text-white hover:!bg-black transition-all duration-300 cursor-pointer" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    className="text-black hover:text-gray-600 transition-all duration-300"
                    style={{fontSize: '14px'}}
                    onClick={() => router.push("/auth/login")}
                  >
                    Login
                  </Button>
                  <Button
                    className="bg-black hover:bg-gray-800 text-white transition-all duration-300"
                    style={{fontSize: '14px', borderRadius: '4px', padding: '8px 16px'}}
                    onClick={() => router.push("/auth/register")}
                  >
                    Register
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile menu button - 增大触摸区域到44px */}
            <div className="md:hidden">
              <Button 
                variant="ghost" 
                onClick={() => setIsOpen(!isOpen)} 
                className="text-black hover:text-gray-600 transition-all duration-300 w-11 h-11 p-0 flex items-center justify-center"
                style={{ minWidth: '44px', minHeight: '44px' }}
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation - 全屏菜单 */}
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          />
          
          {/* 全屏移动端菜单 */}
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="bg-white h-full overflow-y-auto">
              {/* 菜单头部 */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-2">
                  <div className="relative w-8 h-8 rounded-md overflow-hidden">
                    <div className="absolute top-0 left-0 w-8 h-8 bg-black"></div>
                    <div className="absolute top-[7px] left-[7px] w-[17px] h-[17px]">
                      <div className="absolute top-[1px] left-[4px] w-[9px] h-[4px] bg-[#e0f900]"></div>
                      <div className="absolute top-[1px] left-[9px] w-[4px] h-[7px] bg-[#e0f900]"></div>
                      <div className="absolute top-[5px] left-[10px] w-[7px] h-[3px] bg-[#e0f900]"></div>
                    </div>
                    <div className="absolute top-[8px] left-[7px] w-[4px] h-[7px] bg-[#e0f900]"></div>
                    <div className="absolute top-[17px] left-[21px] w-[4px] h-[7px] bg-[#e0f900] rotate-180"></div>
                    <div className="absolute top-[20px] left-[12px] w-[9px] h-[4px] bg-[#e0f900] rotate-180"></div>
                    <div className="absolute top-[17px] left-[12px] w-[4px] h-[7px] bg-[#e0f900] rotate-180"></div>
                    <div className="absolute top-[17px] left-[7px] w-[7px] h-[3px] bg-[#e0f900] rotate-180"></div>
                  </div>
                  <img 
                    src="/pvpai-logo.png" 
                    alt="PVPAI Logo" 
                    className="w-8 h-8 rounded-md object-contain"
                  />
                  <span className="text-lg font-semibold text-black">PVPAI</span>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={() => setIsOpen(false)}
                  className="text-black hover:text-gray-600 w-11 h-11 p-0 flex items-center justify-center"
                  style={{ minWidth: '44px', minHeight: '44px' }}
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>

              {/* 菜单内容 */}
              <div className="p-4 space-y-2">
                {navItems.map((item) => (
                  <div key={item.href} className="space-y-1">
                    {item.subItems ? (
                      <>
                        {/* 主菜单项 */}
                        <div className="flex items-center space-x-3 px-4 py-4 text-black font-medium border-b border-gray-100">
                          <item.icon className="w-5 h-5" />
                          <span className="text-base">{item.label}</span>
                        </div>
                        {/* 子菜单项 */}
                        {item.subItems.map((subItem) => (
                          <button
                            key={subItem.href}
                            onClick={() => handleNavClick(subItem.href, subItem.requireAuth)}
                            className="flex items-center space-x-3 px-8 py-4 text-gray-600 hover:text-black hover:bg-gray-50 transition-all duration-300 w-full text-left rounded-lg"
                            style={{ minHeight: '44px' }}
                          >
                            <subItem.icon className="w-4 h-4" />
                            <span className="text-base">{subItem.label}</span>
                          </button>
                        ))}
                      </>
                    ) : (
                      <button
                        onClick={() => handleNavClick(item.href, item.requireAuth)}
                        className="flex items-center space-x-3 px-4 py-4 text-black hover:text-gray-600 hover:bg-gray-50 transition-all duration-300 w-full text-left rounded-lg"
                        style={{ minHeight: '44px' }}
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="text-base font-medium">{item.label}</span>
                      </button>
                    )}
                  </div>
                ))}

                {/* 用户区域 */}
                <div className="pt-6 mt-6 border-t border-gray-200">
                  {user ? (
                    <div className="space-y-2">
                      {/* 用户信息 */}
                      <div className="flex items-center space-x-3 px-4 py-4 bg-gray-50 rounded-lg">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar || "/2UQMAMmk_400x400.png"} alt={user.username} />
                          <AvatarFallback className="bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-bold">
                            {user.username.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-black">{user.username}</p>
                          {user.email && <p className="text-sm text-gray-600 truncate">{user.email}</p>}
                        </div>
                      </div>
                      
                      {/* 用户菜单 */}
                      <button
                        onClick={(e) => { e.preventDefault(); toast.info('Coming Soon', {duration: 1500}); }}
                        className="flex items-center space-x-3 px-4 py-4 text-black hover:bg-gray-50 transition-all duration-300 w-full text-left rounded-lg"
                        style={{ minHeight: '44px' }}
                      >
                        <User className="w-5 h-5" />
                        <span className="text-base">Profile</span>
                      </button>
                      
                      <button
                        onClick={(e) => { e.preventDefault(); toast.info('Coming Soon', {duration: 1500}); }}
                        className="flex items-center space-x-3 px-4 py-4 text-black hover:bg-gray-50 transition-all duration-300 w-full text-left rounded-lg"
                        style={{ minHeight: '44px' }}
                      >
                        <Settings className="w-5 h-5" />
                        <span className="text-base">Settings</span>
                      </button>
                      
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-4 text-red-600 hover:bg-red-50 transition-all duration-300 w-full text-left rounded-lg"
                        style={{ minHeight: '44px' }}
                      >
                        <LogOut className="w-5 h-5" />
                        <span className="text-base">Logout</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Button
                        className="w-full bg-black hover:bg-gray-800 text-white transition-all duration-300 rounded-lg"
                        style={{ minHeight: '44px', fontSize: '16px' }}
                        onClick={() => {
                          router.push("/auth/login")
                          setIsOpen(false)
                        }}
                      >
                        Login
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full border-black text-black hover:bg-black hover:text-white transition-all duration-300 rounded-lg"
                        style={{ minHeight: '44px', fontSize: '16px' }}
                        onClick={() => {
                          router.push("/auth/register")
                          setIsOpen(false)
                        }}
                      >
                        Register
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
