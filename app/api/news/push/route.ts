import { NextRequest, NextResponse } from 'next/server'

interface NewsItem {
  id: string;
  company: string;
  company_en: string;
  news: string;
  news_en: string;
  recommendation: {
    type: 'leverage' | 'spot';
    action: 'long' | 'short' | 'buy';
    leverage?: number;
    target_return: number;
    investment_amount: number;
    amount: number;
    symbol: string;
  };
}

interface ChatMessage {
  id: string;
  content: string;
  sender: 'news_alert';
  timestamp: string;
  language: 'en' | 'zh';
  newsAlert: {
    title: string;
    items: NewsItem[];
  };
}

interface TradeServerNewsItem {
  id: number;
  title: string;
  content: string;
  timestamp: string;
  decision: string;
  advisor_message?: string;
  advisor_message_cn?: string;
  trade_strategy?: any;
}
const TRADE_SERVER_URL = process.env.TRADE_SERVER_URL || 'http://localhost:3002';

export async function GET(request: NextRequest) {
  try {
    // 获取语言参数，默认为英文
    const { searchParams } = new URL(request.url)
    const language = (searchParams.get('lang') as 'en' | 'zh') || 'en'
    
    // 调用 trade-server 的新闻API获取当天推送新闻
    const response = await fetch(`${TRADE_SERVER_URL}/news/push/today`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch news from trade-server: ${response.status}`)
    }

    const newsData: TradeServerNewsItem[] = await response.json()

    // 如果没有新闻数据，返回空数组
    if (!newsData || newsData.length === 0) {
      return NextResponse.json([])
    }

    // 将新闻数据转换为前端需要的 ChatMessage 格式
    const chatMessages: ChatMessage[] = newsData.map((news, index) => {
      // 解析交易策略JSON
      let tradingStrategy
      try {
        tradingStrategy = news.trade_strategy || null
      } catch (error) {
        console.error('Failed to parse trading strategy:', error)
        tradingStrategy = null
      }

      // 从标题中提取公司名称（假设格式为 "公司名称 - 新闻内容"）
      const titleParts = news.title.split(' - ')
      const companyZh = news.trade_strategy?.companyNameCn || news.trade_strategy?.companyName || '未知公司'
      const companyEn = news.trade_strategy?.companyName || 'Unknown Company'
      
      // 准备中英文新闻内容
      let newsContentZh: string
      let newsContentEn: string
      
      if (titleParts.length > 1) {
        newsContentZh = titleParts.slice(1).join(' - ')
        newsContentEn = titleParts.slice(1).join(' - ')
      } else {
        newsContentZh = news.advisor_message_cn || news.advisor_message || ''
        newsContentEn = news.advisor_message || news.advisor_message_cn || ''
      }

      // 映射 direction 到 action
      let mappedAction: 'long' | 'short' | 'buy' = 'long'
      if (tradingStrategy?.direction) {
        if (tradingStrategy.direction === 'Sell') {
          mappedAction = 'short'
        } else if (tradingStrategy.direction === 'Buy') {
          mappedAction = 'long'
        }
      }

      // 构建新闻项目
      const newsItem: NewsItem = {
        id: news.id.toString(),
        company: companyZh,
        company_en: companyEn,
        news: newsContentZh,
        news_en: newsContentEn,
        recommendation: {
          type: tradingStrategy?.type || 'leverage',
          action: mappedAction,
          leverage: parseInt(tradingStrategy?.leverage) || 10,
          target_return: tradingStrategy?.target_return || 15,
          investment_amount: tradingStrategy?.investment_amount || 1000,
          amount: tradingStrategy?.amount || 100,
          symbol: tradingStrategy?.companyCode || null
        }
      }
      // 根据语言设置标题
      const alertTitle = language === 'zh' ? '📈 今日投资机会推荐' : '📈 Today\'s Investment Opportunities'
      
      // 构建聊天消息
      const chatMessage: ChatMessage = {
        id: `news_${news.id}`,
        content: '',
        sender: 'news_alert',
        timestamp: new Date(parseInt(news.timestamp)- 8 * 60 * 60 * 1000).toISOString(),
        language: language,
        newsAlert: {
          title: alertTitle,
          items: [newsItem]
        }
      }

      return chatMessage
    })

    return NextResponse.json(chatMessages.slice(0,20).sort((a, b) => a.timestamp.localeCompare(b.timestamp)), {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    })
  } catch (error) {
    console.error('Error fetching push news:', error)
    return NextResponse.json(
      { error: 'Failed to fetch push news' },
      { 
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      }
    )
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}