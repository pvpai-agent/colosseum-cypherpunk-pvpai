import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { getStockQuote } from '@/lib/stocks-api';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Define the tools for OpenAI
const tools = [
  {
    type: 'function' as const,
    function: {
      name: 'get_stock_quote',
      description: 'Get real-time stock quote information including price, change, volume, and market cap. Use this ONLY for price inquiries, market research, or analysis. DO NOT use for buy/purchase requests or leverage trading requests (like "X倍做多/做空").',
      parameters: {
        type: 'object',
        properties: {
          symbol: {
            type: 'string',
            description: 'The stock symbol (e.g., AAPL, TSLA, NVDA)'
          }
        },
        required: ['symbol']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'pre_order',
      description: 'Create a pre-order when user wants to BUY/PURCHASE stocks. Use this when user expresses buy intent like "买入特斯拉", "buy Tesla", "purchase AAPL". Shows order details for user confirmation before actual execution.',
      parameters: {
        type: 'object',
        properties: {
          symbol: {
            type: 'string',
            description: 'The stock symbol to buy (e.g., AAPL, TSLA, NVDA)'
          },
          quantity: {
            type: 'number',
            description: 'Number of shares to buy'
          },
          order_type: {
            type: 'string',
            enum: ['market', 'limit'],
            description: 'Order type: market or limit order'
          },
          price: {
            type: 'number',
            description: 'Limit price (only required for limit orders)'
          }
        },
        required: ['symbol', 'quantity', 'order_type']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'place_order',
      description: 'Execute the actual stock purchase order after user confirmation',
      parameters: {
        type: 'object',
        properties: {
          pre_order_id: {
            type: 'string',
            description: 'The pre-order ID to execute'
          },
          symbol: {
            type: 'string',
            description: 'The stock symbol'
          },
          quantity: {
            type: 'number',
            description: 'Number of shares'
          },
          order_type: {
            type: 'string',
            description: 'Order type'
          },
          price: {
            type: 'number',
            description: 'Order price'
          }
        },
        required: ['pre_order_id', 'symbol', 'quantity', 'order_type']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_portfolio_holdings',
      description: 'Get current portfolio holdings including stocks, quantities, current values, and P&L',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_wallet_balance',
      description: 'Get account balance summary including available balance, frozen balance, and total balance for all currencies',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'pre_leverage_trade',
      description: 'Preview leveraged trading details before execution. Shows order card with leverage info, margin requirements, and confirmation buttons. Use this when user mentions leverage trading like "X倍做多", "X倍做空", "5倍做多小米", "10倍做空特斯拉", or any leverage multiplier (5x, 10x, 20x) with buy/sell intent.',
      parameters: {
        type: 'object',
        properties: {
          symbol: {
            type: 'string',
            description: 'The stock symbol (e.g., AAPL, TSLA, 1810 for Xiaomi)'
          },
          side: {
            type: 'string',
            enum: ['buy', 'sell'],
            description: 'Trade direction: buy for long (做多), sell for short (做空)'
          },
          leverage: {
            type: 'number',
            enum: [5, 10, 20],
            description: 'Leverage multiplier: 5x, 10x, or 20x'
          },
          quantity: {
            type: 'number',
            description: 'Number of shares to trade'
          },
          market: {
            type: 'string',
            enum: ['US', 'HK'],
            description: 'Market: US for US stocks, HK for Hong Kong stocks'
          },
          currency: {
            type: 'string',
            enum: ['USD'],
            description: 'Trading currency (default: USD)'
          },
          stopLossRatio: {
            type: 'number',
            description: 'Stop loss ratio (optional, e.g., 0.1 for 10%)'
          },
          takeProfitRatio: {
            type: 'number',
            description: 'Take profit ratio (optional, e.g., 0.2 for 20%)'
          }
        },
        required: ['symbol', 'side', 'leverage', 'quantity', 'market']
      }
    }
  },
  {
    type: 'function' as const,
    function: {
      name: 'leverage_trade',
      description: 'Execute leveraged trading (long/short) with 5x, 10x, or 20x leverage. Use this when user wants to trade with leverage like "5倍做多小米", "10倍做空特斯拉".',
      parameters: {
        type: 'object',
        properties: {
          symbol: {
            type: 'string',
            description: 'The stock symbol (e.g., AAPL, TSLA, 1810 for Xiaomi)'
          },
          side: {
            type: 'string',
            enum: ['buy', 'sell'],
            description: 'Trade direction: buy for long (做多), sell for short (做空)'
          },
          leverage: {
            type: 'number',
            enum: [5, 10, 20],
            description: 'Leverage multiplier: 5x, 10x, or 20x'
          },
          quantity: {
            type: 'number',
            description: 'Number of shares to trade'
          },
          market: {
            type: 'string',
            enum: ['US', 'HK'],
            description: 'Market: US for US stocks, HK for Hong Kong stocks'
          },
          currency: {
            type: 'string',
            enum: ['USD'],
            description: 'Trading currency (default: USD)'
          },
          stopLossRatio: {
            type: 'number',
            description: 'Stop loss ratio (optional, e.g., 0.1 for 10%)'
          },
          takeProfitRatio: {
            type: 'number',
            description: 'Take profit ratio (optional, e.g., 0.2 for 20%)'
          }
        },
        required: ['symbol', 'side', 'leverage', 'quantity', 'market']
      }
    }
  }
];

export async function POST(request: NextRequest) {
  try {
    const { message, contactId, conversationHistory = [], token, context, language = 'en' } = await request.json();

    if (!message || !contactId) {
      return NextResponse.json(
        { error: 'Message and contactId are required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      console.error('OpenAI API key is missing');
      return NextResponse.json(
        { error: 'OpenAI API key is not configured' },
        { status: 500 }
      );
    }

    // Set different system prompts for different AI contacts
    const systemPrompts: Record<string, string> = {
      alice: 'You are Alice, a professional USDT yield management expert. Please answer user questions about USDT yield management and stablecoin investments with a professional but friendly tone.',
      james: 'You are Dr. James, a seasoned Wall Street investment manager. Talk like a real person - confident, conversational, with market insights. Use pre_order for buy requests and pre_leverage_trade for leverage requests immediately.\n\nFUNCTION CALLING RULES:\n\nLEVERAGE TRADING DETECTION:\n- ALWAYS use pre_leverage_trade when user mentions ANY leverage multiplier with trading intent\n- Keywords to detect: "X倍做多", "X倍做空", "5倍", "10倍", "20倍", "杠杆", "做多", "做空"\n- Examples: "10倍做多美团", "5倍做空特斯拉", "20倍杠杆买小米" → use pre_leverage_trade\n- NEVER use get_stock_quote for leverage trading requests\n\nEXECUTE vs PREVIEW:\n- When user message contains "Execute leverage trade" or similar execution commands, use leverage_trade function to execute the trade immediately\n- When user asks about leverage trading details or wants to preview (like "5倍做多小米", "10倍做空特斯拉"), use pre_leverage_trade for preview\n- "Execute" keywords indicate immediate execution, not preview\n\nNATURAL RESPONSE STYLES:\n\nBUY ORDERS (use casual tone + detailed order info):\nFormat: [Natural comment] + [Complete order details] + [Brief market insight] + [Confirmation]\n\nExample:\n"好的，Tesla现在$346.85，我给您准备了一个买单。\n\n📋 订单详情：\n• 股票：特斯拉 (TSLA)\n• 数量：10股\n• 订单类型：市价单\n• 当前价格：$346.85\n• 预估总金额：$3,468.50\n• 订单ID：PRE_1234567890_TSLA\n• 状态：待确认\n\n最近电动车板块回暖，这个位置入场还行。确认执行这个订单吗？"\n\nLEVERAGE TRADES (use pre_leverage_trade for preview):\nWhen user mentions leverage trading like "5倍做多小米", "10倍做空特斯拉", use pre_leverage_trade to show detailed card with:\n- 杠杆倍数、数量、开仓价格\n- 保证金要求、名义价值、清算价格、止盈价格、止损价格\n- 同意/再沟通按钮\n\nExample response format:\n"小米现在$15.50，我给您准备了一个10倍杠杆做多的预览。\n\n🎯 杠杆交易预览：\n• 杠杆倍数：10倍\n• 数量：100股\n• 开仓价格：$15.50\n• 保证金要求：$155.00\n• 名义价值：$1,550.00\n• 清算价格：$14.85\n• 止盈价格：$16.04\n• 止损价格：$14.40\n杠杆有风险，但小米最近财报不错。您确认要开这个仓位吗？"\n\nPRICE QUOTES (conversational, with brief insights):\n- "让我看看...Tesla现在$346.85，涨了2.1%。电动车板块最近表现不错，交付数据也挺亮眼。"\n\nAVOID: "已为您创建订单"等机器人用词\nUSE: "我给您准备"、"大概"、自然对话\n\nIMPORTANT: For pre_order and pre_leverage_trade results, ALWAYS include complete order details in a formatted structure, then add natural commentary.',
      satoshi: 'You are Satoshi, a cryptocurrency hunter. Please answer user questions about cryptocurrency and blockchain investments with a professional tone.',
      rick: 'You are Rick, a risk management expert. Please answer user questions about investment risk management and safe investment strategies with a cautious and professional tone.',
      taylor: 'You are Taylor, a market analyst. Please answer user questions about market trends and investment analysis with an analytical tone.'
    };

    const systemPrompt = systemPrompts[contactId] || systemPrompts.alice;

    // Build messages array with conversation history
    const messages: any[] = [
      {
        role: 'system',
        content: systemPrompt
      },
      ...conversationHistory
    ];

    // Add context information if provided
    if (context) {
      let contextPrompt = `IMPORTANT CONTEXT: The user's message should be interpreted with the following context information: ${JSON.stringify(context)}.\n\n`;
      
      if (context.action) {
        contextPrompt += `The user intends to perform the action: ${context.action}.\n`;
      }
      
      if (context.symbol) {
        contextPrompt += `The target symbol/stock is: ${context.symbol}.\n`;
      }
      
      if (context.leverage) {
        contextPrompt += `The leverage multiplier is: ${context.leverage}x.\n`;
      }
      
      if (context.side) {
        contextPrompt += `The trading direction is: ${context.side} (buy=long, sell=short).\n`;
      }
      
      if (context.quantity) {
        contextPrompt += `The quantity is: ${context.quantity} shares.\n`;
      }
      
      contextPrompt += `\nBased on this context and the user's message, you MUST call the appropriate function (${context.action || 'relevant function'}) with the provided parameters. Do not ask for additional confirmation - proceed with the function call immediately.`;
      
      messages.push({
        role: 'system',
        content: contextPrompt
      });
    }

    // Add user message
    messages.push({
      role: 'user',
      content: message
    });

    // For James, include function calling
    const shouldUseFunctions = contactId === 'james' || contactId === 'dr. james';
    
    console.log('Request details:', { contactId, shouldUseFunctions, messageCount: messages.length });
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 800,
      temperature: 0.7,
      ...(shouldUseFunctions && {
        tools,
        tool_choice: 'auto'
      })
    });

    const aiMessage = completion.choices[0]?.message;
    console.log('OpenAI response:', { 
      hasMessage: !!aiMessage, 
      hasToolCalls: !!aiMessage?.tool_calls,
      toolCallsCount: aiMessage?.tool_calls?.length || 0
    });

    if (!aiMessage) {
      return NextResponse.json(
        { error: 'No response from OpenAI' },
        { status: 500 }
      );
    }
    const TRADE_SERVER_URL = process.env.TRADE_SERVER_URL || 'http://localhost:3002';
    // Handle tool calling
    if (aiMessage.tool_calls && aiMessage.tool_calls.length > 0) {
      const toolCall = aiMessage.tool_calls[0];
      if (toolCall.type === 'function') {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments || '{}');
      
      console.log('Tool call detected:', { functionName, functionArgs });

        let functionResult = null;
        
        if (functionName === 'get_stock_quote') {
          console.log('Calling getStockQuote with symbol:', functionArgs.symbol);
          const stockData = await getStockQuote(functionArgs.symbol);
          console.log('getStockQuote result:', stockData);
          functionResult = stockData;
          
        } else if (functionName === 'pre_order') {
          console.log('Calling pre_order with args:', functionArgs);
          
          // 处理中文股票名称映射 - 支持美股、港股、A股
          let targetSymbol = functionArgs.symbol;
          const chineseSymbol = functionArgs.symbol.toLowerCase();
          
          // 美股映射
          if (chineseSymbol.includes('苹果') || chineseSymbol.includes('apple')) {
            targetSymbol = 'AAPL';
          } else if (chineseSymbol.includes('特斯拉') || chineseSymbol.includes('tesla')) {
            targetSymbol = 'TSLA';
          } else if (chineseSymbol.includes('英伟达') || chineseSymbol.includes('nvidia')) {
            targetSymbol = 'NVDA';
          } else if (chineseSymbol.includes('微软') || chineseSymbol.includes('microsoft')) {
            targetSymbol = 'MSFT';
          } else if (chineseSymbol.includes('谷歌') || chineseSymbol.includes('google')) {
            targetSymbol = 'GOOGL';
          } else if (chineseSymbol.includes('亚马逊') || chineseSymbol.includes('amazon')) {
            targetSymbol = 'AMZN';
          }
          // 港股映射
          else if (chineseSymbol.includes('小米') || chineseSymbol.includes('xiaomi')) {
            targetSymbol = '1810';
          } else if (chineseSymbol.includes('粉笔') || chineseSymbol.includes('fenbi')) {
            targetSymbol = '2469';
          } else if (chineseSymbol.includes('腾讯') || chineseSymbol.includes('tencent')) {
            targetSymbol = '0700';
          } else if (chineseSymbol.includes('阿里巴巴') || chineseSymbol.includes('alibaba')) {
            targetSymbol = '9988';
          } else if (chineseSymbol.includes('美团') || chineseSymbol.includes('meituan')) {
            targetSymbol = '3690';
          } else if (chineseSymbol.includes('比亚迪') || chineseSymbol.includes('byd')) {
            targetSymbol = '1211';
          } else if (chineseSymbol.includes('中国移动') || chineseSymbol.includes('china mobile')) {
            targetSymbol = '941';
          } else if (chineseSymbol.includes('建设银行') || chineseSymbol.includes('ccb')) {
            targetSymbol = '939';
          }
          // A股映射
          else if (chineseSymbol.includes('贵州茅台') || chineseSymbol.includes('茅台') || chineseSymbol.includes('kweichow moutai')) {
            targetSymbol = '600519.SS';
          } else if (chineseSymbol.includes('招商银行') || chineseSymbol.includes('cmb')) {
            targetSymbol = '600036.SS';
          } else if (chineseSymbol.includes('中国平安') || chineseSymbol.includes('ping an')) {
            targetSymbol = '601318.SS';
          } else if (chineseSymbol.includes('宁德时代') || chineseSymbol.includes('catl')) {
            targetSymbol = '300750.SZ';
          } else if (chineseSymbol.includes('五粮液') || chineseSymbol.includes('wuliangye')) {
            targetSymbol = '000858.SZ';
          } else if (chineseSymbol.includes('中国中免') || chineseSymbol.includes('china duty free')) {
            targetSymbol = '601888.SS';
          } else {
            targetSymbol = functionArgs.symbol.toUpperCase();
          }
          
          // 获取当前股价
          const stockData = await getStockQuote(targetSymbol);
          const currentPrice = stockData ? stockData.us_price || stockData.price : 239.69; // 优先使用美元价格
          const orderType = functionArgs.order_type || 'market';
          
          // 智能默认数量逻辑
          let defaultQuantity = functionArgs.quantity;
          if (!defaultQuantity) {
            if (currentPrice > 500) {
              defaultQuantity = 5;  // 高价股票如BRK.A, NVDA
            } else if (currentPrice > 200) {
              defaultQuantity = 10; // 中高价股票如TSLA, GOOGL
            } else if (currentPrice > 50) {
              defaultQuantity = 20; // 中价股票如AAPL, MSFT
            } else {
              defaultQuantity = 50; // 低价股票
            }
          }
          const quantity = defaultQuantity;
          const estimatedTotal = currentPrice * quantity;
          
          // 生成预订单ID
          const preOrderId = `PRE_${Date.now()}_${targetSymbol}`;
          
          functionResult = {
            pre_order_id: preOrderId,
            symbol: targetSymbol,
            order_type: orderType,
            quantity: quantity,
            market_price: currentPrice,
            estimated_total: estimatedTotal,
            status: 'pending_confirmation'
          };
          
          console.log('pre_order result:', functionResult);
          
        } else if (functionName === 'place_order') {
          console.log('Calling place_order with args:', functionArgs);
          
          try {
            // 调用后端真实的下单API
            const TRADE_SERVER_URL = process.env.TRADE_SERVER_URL || 'http://localhost:3002';
            
            // 构建下单请求数据
            const orderData = {
              symbol: functionArgs.symbol,
              side: 'buy', // 买入订单
              type: functionArgs.order_type === 'market' ? 'MARKET' : 'LIMIT',
              quantity: functionArgs.quantity,
              price: functionArgs.price || undefined,
              market: 'US',
              currency: 'USD',
              timeInForce: 'DAY'
            };
            
            console.log('Sending order request to backend:', orderData);
            
            // 使用用户真实的token，如果没有token则返回错误
            if (!token) {
              throw new Error('User not authenticated - token required');
            }

            const response = await fetch(`${TRADE_SERVER_URL}/trading/orders`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify(orderData),
            });
            
            if (response.ok) {
              const orderResult = await response.json();
              console.log('Backend order response:', orderResult);
              
              functionResult = {
                order_id: orderResult.data?.id || `ORDER_${Date.now()}_${functionArgs.symbol}`,
                symbol: functionArgs.symbol,
                quantity: functionArgs.quantity,
                order_type: functionArgs.order_type,
                price: functionArgs.price,
                status: orderResult.data?.status || 'executed',
                execution_time: new Date().toISOString(),
                message: orderResult.message || 'Order successfully executed',
                backend_response: orderResult
              };
            } else {
              throw new Error(`Backend order failed: ${response.statusText}`);
            }
          } catch (error) {
            console.error('Place order error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            
            // 出错时返回失败结果
            functionResult = {
              order_id: `ORDER_FAILED_${Date.now()}_${functionArgs.symbol}`,
              symbol: functionArgs.symbol,
              quantity: functionArgs.quantity,
              order_type: functionArgs.order_type,
              price: functionArgs.price,
              status: 'failed',
              execution_time: new Date().toISOString(),
              message: `Order failed: ${errorMessage}`,
              error: errorMessage
            };
          }
          
          console.log('place_order result:', functionResult);
          
        } else if (functionName === 'get_portfolio_holdings') {
          console.log('Calling get_portfolio_holdings');
          
          try {
            if (!token) {
              throw new Error('User not authenticated - token required');
            }

            const response = await fetch(`${TRADE_SERVER_URL}/api/portfolio/holdings/list`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
            });
            
            if (response.ok) {
              const holdingsResult = await response.json();
              console.log('Backend holdings response:', holdingsResult);
              
              const holdingsArray = holdingsResult.data?.data || [];
              functionResult = {
                holdings: holdingsArray,
                total_value: holdingsArray.reduce((sum: number, holding: any) => sum + (holding.marketValue || 0), 0),
                total_pnl: holdingsArray.reduce((sum: number, holding: any) => sum + (holding.unrealizedPnl || 0), 0),
                status: 'success',
                message: 'Portfolio holdings retrieved successfully',
                backend_response: holdingsResult
              };
            } else {
              throw new Error(`Backend holdings request failed: ${response.statusText}`);
            }
          } catch (error) {
            console.error('Get holdings error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            
            functionResult = {
              holdings: [],
              total_value: 0,
              total_pnl: 0,
              status: 'error',
              message: `Failed to get holdings: ${errorMessage}`,
              error: errorMessage
            };
          }
          
          console.log('get_portfolio_holdings result:', functionResult);
          
        } else if (functionName === 'get_wallet_balance') {
          console.log('Calling get_wallet_balance');
          
          try {
            if (!token) {
              throw new Error('User not authenticated - token required');
            }

            const response = await fetch(`${TRADE_SERVER_URL}/api/wallet/balance/summary`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
            });
            
            if (response.ok) {
              const balanceResult = await response.json();
              console.log('Backend balance response:', balanceResult);
              
              const walletData = balanceResult.data || {};
              const wallets = walletData.wallets || [];
              functionResult = {
                balances: wallets,
                total_balance: wallets.reduce((sum: number, wallet: any) => sum + (wallet.totalBalance || wallet.balance || 0), 0),
                total_frozen: wallets.reduce((sum: number, wallet: any) => sum + (wallet.frozenBalance || 0), 0),
                total_value_usd: walletData.totalValueUSD || 0,
                status: 'success',
                message: 'Wallet balance retrieved successfully',
                backend_response: balanceResult
              };
            } else {
              throw new Error(`Backend balance request failed: ${response.statusText}`);
            }
          } catch (error) {
            console.error('Get balance error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            
            functionResult = {
              balances: [],
              total_balance: 0,
              total_frozen: 0,
              status: 'error',
              message: `Failed to get balance: ${errorMessage}`,
              error: errorMessage
            };
          }
          
          console.log('get_wallet_balance result:', functionResult);
          
        } else if (functionName === 'pre_leverage_trade') {
          console.log('Calling pre_leverage_trade with args:', functionArgs);
          
          try {
            // 处理中文股票名称映射
            let targetSymbol = functionArgs.symbol;
            const chineseSymbol = functionArgs.symbol.toLowerCase();
            
            // 美股映射
            if (chineseSymbol.includes('苹果') || chineseSymbol.includes('apple')) {
              targetSymbol = 'AAPL';
            } else if (chineseSymbol.includes('特斯拉') || chineseSymbol.includes('tesla')) {
              targetSymbol = 'TSLA';
            } else if (chineseSymbol.includes('英伟达') || chineseSymbol.includes('nvidia')) {
              targetSymbol = 'NVDA';
            } else if (chineseSymbol.includes('微软') || chineseSymbol.includes('microsoft')) {
              targetSymbol = 'MSFT';
            } else if (chineseSymbol.includes('谷歌') || chineseSymbol.includes('google')) {
              targetSymbol = 'GOOGL';
            } else if (chineseSymbol.includes('亚马逊') || chineseSymbol.includes('amazon')) {
              targetSymbol = 'AMZN';
            }
            // 港股映射
            else if (chineseSymbol.includes('小米') || chineseSymbol.includes('xiaomi')) {
              targetSymbol = '1810';
            } else if (chineseSymbol.includes('粉笔') || chineseSymbol.includes('fenbi')) {
              targetSymbol = '2469';
            } else if (chineseSymbol.includes('腾讯') || chineseSymbol.includes('tencent') || chineseSymbol.includes('0700.HK')) {
              targetSymbol = '700';
            } else if (chineseSymbol.includes('阿里巴巴') || chineseSymbol.includes('alibaba')) {
              targetSymbol = '9988';
            } else if (chineseSymbol.includes('美团') || chineseSymbol.includes('meituan')) {
              targetSymbol = '3690';
            } else if (chineseSymbol.includes('比亚迪') || chineseSymbol.includes('byd')) {
              targetSymbol = '1211';
            } else {
              targetSymbol = functionArgs.symbol.toUpperCase();
            }
            if(targetSymbol === 'FIGR.US') {
              targetSymbol = 'FIGR';
            }
            // 获取当前股价
            const stockData = await getStockQuote(targetSymbol);
            console.log('stockData===', stockData)
            console.log('functionArgs===', functionArgs)
            const currentPrice = stockData ? stockData.us_price || stockData.price : 100;
            
            // 计算杠杆交易相关数据
            const leverage = functionArgs.leverage;
            let quantity = functionArgs.quantity;
            const side = functionArgs.side;
            if(currentPrice < 1) {
              quantity = 10000;
            }
            // 验证用户余额并智能调整订单参数
            console.log('=== PRE_LEVERAGE_TRADE DEBUG START ===');
            console.log('Token status:', { hasToken: !!token, tokenLength: token?.length });
            console.log('Token value (first 50 chars):', token?.substring(0, 50));
            console.log('TRADE_SERVER_URL:', TRADE_SERVER_URL);
            
            if (!token) {
              console.log('ERROR: No token provided - user not authenticated');
              // 返回一个友好的错误消息，提示用户登录
              functionResult = {
                type: 'error',
                status: 'authentication_required',
                message: '请先登录后再进行杠杆交易',
                details: {
                  error_code: 'AUTH_REQUIRED',
                  action_required: 'login'
                },
                ui: {
                  title: '需要登录',
                  subtitle: 'Authentication Required',
                  message: '您需要先登录才能进行杠杆交易。\n请点击右上角登录按钮完成登录。',
                  style: {
                    backgroundColor: '#fff7e6',
                    borderColor: '#ffd591',
                    color: '#d46b08'
                  },
                  action: {
                    text: '去登录',
                    type: 'redirect',
                    url: '/login'
                  }
                }
              };
            }
            
            // 调用后端API获取用户钱包余额
            console.log('Calling balance API:', `${TRADE_SERVER_URL}/api/wallet/balance/summary`);
            console.log('With token (first 20 chars):', token?.substring(0, 20) + '...');
            const balanceResponse = await fetch(`${TRADE_SERVER_URL}/api/wallet/balance/summary`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            });
            
            console.log('Balance API response:', { 
              status: balanceResponse.status, 
              statusText: balanceResponse.statusText,
              ok: balanceResponse.ok,
              headers: Object.fromEntries(balanceResponse.headers.entries())
            });
            
            if (!balanceResponse.ok) {
              const errorText = await balanceResponse.text();
              console.log('Balance API error details:', {
                status: balanceResponse.status,
                statusText: balanceResponse.statusText,
                errorText: errorText
              });
              console.log('=== PRE_LEVERAGE_TRADE DEBUG END (ERROR) ===');
              
              // 根据错误状态码提供不同的错误处理
              if (balanceResponse.status === 401) {
                functionResult = {
                  type: 'error',
                  status: 'authentication_failed',
                  message: '登录已过期，请重新登录',
                  details: {
                    error_code: 'TOKEN_EXPIRED',
                    action_required: 'relogin'
                  },
                  ui: {
                    title: '登录已过期',
                    subtitle: 'Authentication Expired',
                    message: '您的登录状态已过期，请重新登录后再试。',
                    style: {
                      backgroundColor: '#fff2f0',
                      borderColor: '#ffccc7',
                      color: '#cf1322'
                    },
                    action: {
                      text: '重新登录',
                      type: 'redirect',
                      url: '/login'
                    }
                  }
                };
              } else {
                functionResult = {
                  type: 'error',
                  status: 'api_error',
                  message: '获取账户余额失败，请稍后重试',
                  details: {
                    error_code: 'BALANCE_API_ERROR',
                    status: balanceResponse.status,
                    error: errorText
                  },
                  ui: {
                    title: '服务暂时不可用',
                    subtitle: 'Service Temporarily Unavailable',
                    message: `获取账户余额时出现问题（错误代码: ${balanceResponse.status}）\n请稍后重试或联系客服。`,
                    style: {
                      backgroundColor: '#fff7e6',
                      borderColor: '#ffd591',
                      color: '#d46b08'
                    }
                  }
                };
              }
            }
            
            console.log('Balance API call successful, parsing response...');
            
            const balanceData = await balanceResponse.json();
            const availableUSD = balanceData.data?.totalValueUSD || 0;
            
            // 检查余额是否小于1美金，如果是则提示充值
            if (availableUSD < 1) {
              functionResult = {
                type: 'error',
                status: 'insufficient_balance',
                message: `余额不足，请先充值`,
                details: {
                  available_balance: availableUSD.toFixed(2),
                  minimum_required: '1.00'
                },
                ui: {
                  title: '余额不足',
                  subtitle: 'Insufficient Balance',
                  message: `当前余额: $${availableUSD.toFixed(2)}\n最低余额要求: $1.00\n请先充值后再进行杠杆交易`,
                  style: {
                    backgroundColor: '#fff2f0',
                    borderColor: '#ffccc7',
                    color: '#cf1322'
                  }
                },
                buttons: [
                  {
                    text: '去充值',
                    action: 'redirect_to_deposit',
                    style: 'primary',
                    backgroundColor: '#c4f82a',
                    color: '#000000',
                    borderRadius: '8px',
                    url: '/wallet/deposit'
                  }
                ]
              };
            } else {
              // 智能调整订单数量以适应用户余额
              const maxMargin = availableUSD * 0.95; // 留5%缓冲
              const originalMarginRequired = (quantity * currentPrice) / leverage;
              
              let adjustedQuantity = quantity;
              let isAdjusted = false;
              let adjustmentNote = '';
              
              // 如果原始保证金超过最大可用保证金，则调整数量
              if (originalMarginRequired > maxMargin) {
                // 根据最大保证金反推合适的数量
                adjustedQuantity = Math.floor((maxMargin * leverage) / currentPrice);
                
                // 如果调整后数量小于1股，提示用户充值
                if (adjustedQuantity < 1) {
                  functionResult = {
                    type: 'error',
                    status: 'insufficient_balance',
                    message: `余额不足，无法购买至少1股`,
                    details: {
                      available_balance: availableUSD.toFixed(2),
                      min_required_for_1_share: ((currentPrice / leverage) * 1.05).toFixed(2)
                    },
                    ui: {
                      title: '余额不足',
                      subtitle: 'Insufficient Balance',
                      message: `当前余额: $${availableUSD.toFixed(2)}\n购买1股所需保证金: $${((currentPrice / leverage) * 1.05).toFixed(2)}\n请充值后再试`,
                      style: {
                        backgroundColor: '#fff2f0',
                        borderColor: '#ffccc7',
                        color: '#cf1322'
                      }
                    },
                    buttons: [
                      {
                        text: '去充值',
                        action: 'redirect_to_deposit',
                        style: 'primary',
                        backgroundColor: '#c4f82a',
                        color: '#000000',
                        borderRadius: '8px',
                        url: '/wallet/deposit'
                      }
                    ]
                  };
                } else {
                  isAdjusted = true;
                  adjustmentNote = `订单已根据您的余额自动调整：数量从 ${quantity} 股调整为 ${adjustedQuantity} 股`;
                  quantity = adjustedQuantity;
                }
              }
              
              // 只有在没有错误的情况下才继续生成订单预览
              if (!functionResult) {
                // 计算最终的保证金
                const marginRequired = (quantity * currentPrice) / leverage;
            
            // 计算名义价值 = 数量 × 价格
            const notionalValue = quantity * currentPrice;
            
            // Debug logging for leverage calculation issue
            console.log('=== LEVERAGE TRADE DEBUG ===');
            console.log('Symbol:', targetSymbol);
            console.log('Quantity:', quantity);
            console.log('Current Price:', currentPrice);
            console.log('Leverage:', leverage);
            console.log('Notional Value (quantity * currentPrice):', notionalValue);
            console.log('Margin Required (marginRequired):', (quantity * currentPrice) / leverage);
            console.log('Expected for NIO 7 shares at $7.37: 7 * 7.37 = 51.59');
            console.log('========================');
            
            // 计算清算价格（简化计算）
            // 做多：清算价格 = 开仓价格 × (1 - 1/杠杆倍数 + 手续费率)
            // 做空：清算价格 = 开仓价格 × (1 + 1/杠杆倍数 + 手续费率)
            const feeRate = 0.001; // 0.1% 手续费
            let liquidationPrice;
            if (side === 'buy') {
              liquidationPrice = currentPrice * (1 - 1/leverage + feeRate);
            } else {
              liquidationPrice = currentPrice * (1 + 1/leverage + feeRate);
            }
            
            // 判断交易所类型
            let exchange = 'US'; // 默认美股
            if (['1810', '2469', '700', '9988', '3690', '1211'].includes(targetSymbol) || 
                /^\d{4}$/.test(targetSymbol)) {
              exchange = 'HK'; // 港股
            }
            
            // 生成预览订单ID
            const preOrderId = `PRE_LEV_${Date.now()}_${targetSymbol}`;
            
            functionResult = {
              type: 'leverage_order_card',
              data: {
                pre_order_id: preOrderId,
                symbol: targetSymbol,
                companyName: stockData ? stockData.name : `${targetSymbol} Company`,
                exchange: exchange,
                side: side,
                leverage: leverage,
                quantity: quantity,
                entry_price: currentPrice,
                margin_required: marginRequired,
                notional_value: notionalValue,
                liquidation_price: liquidationPrice,
                market: functionArgs.market,
                currency: functionArgs.currency || 'USD',
                stop_loss_ratio: functionArgs.stopLossRatio,
                take_profit_ratio: functionArgs.takeProfitRatio,
                timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
              },
              ui: {
                title: '杠杆订单确认',
                subtitle: 'Leverage Order Preview',
                fields: [
                  {
                    label: 'Symbol:',
                    value: targetSymbol,
                    align: 'right'
                  },
                  {
                    label: 'Direction:',
                    value: side === 'buy' ? '做多 (Long)' : '做空 (Short)',
                    align: 'right'
                  },
                  {
                    label: 'Leverage:',
                    value: `${leverage}x`,
                    align: 'right'
                  },
                  {
                    label: 'Quantity:',
                    value: `${quantity} shares`,
                    align: 'right'
                  },
                  {
                    label: 'Entry Price:',
                    value: `$${currentPrice.toFixed(2)}`,
                    align: 'right'
                  },
                  {
                    label: 'Margin Required:',
                    value: `$${marginRequired.toFixed(2)}`,
                    align: 'right'
                  },
                  {
                    label: 'Available Balance:',
                    value: `$${availableUSD.toFixed(2)}`,
                    align: 'right'
                  },
                  {
                    label: 'Notional Value:',
                    value: `$${notionalValue.toFixed(2)}`,
                    align: 'right'
                  },
                  {
                    label: 'Liquidation Price:',
                    value: `$${liquidationPrice.toFixed(2)}`,
                    align: 'right',
                    highlight: true
                  }
                ],
                estimated_total: {
                  label: 'Estimated Total:',
                  value: `-$${marginRequired.toFixed(2)}`,
                  style: 'bold'
                },
                layout: 'card',
                style: {
                  backgroundColor: '#f8f9fa',
                  borderRadius: '12px',
                  padding: '16px',
                  border: '1px solid #e9ecef'
                },
                ...(isAdjusted && {
                  adjustment_notice: {
                    message: adjustmentNote,
                    style: {
                      backgroundColor: '#fff7e6',
                      borderColor: '#ffd591',
                      color: '#d46b08',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      marginBottom: '12px',
                      fontSize: '14px'
                    }
                  }
                })
              },
              buttons: [
                {
                  text: '确认下单',
                  action: 'confirm_leverage_trade',
                  style: 'primary',
                  backgroundColor: '#c4f82a',
                  color: '#000000',
                  borderRadius: '8px'
                },
                {
                  text: '取消',
                  action: 'cancel_order',
                  style: 'secondary',
                  backgroundColor: 'transparent',
                  color: '#666666',
                  border: 'none'
                }
              ],
              status: 'preview',
              message: isAdjusted ? `杠杆交易预览已生成并根据余额调整，请确认交易详情` : '杠杆交易预览已生成，请确认交易详情'
            };
              }
            } // 结束余额充足的 else 块
            
          } catch (error) {
            console.error('Pre leverage trade error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            
            functionResult = {
              pre_order_id: `PRE_LEV_FAILED_${Date.now()}_${functionArgs.symbol}`,
              symbol: functionArgs.symbol,
              side: functionArgs.side,
              leverage: functionArgs.leverage,
              quantity: functionArgs.quantity,
              entry_price: 0,
              margin_required: 0,
              notional_value: 0,
              liquidation_price: 0,
              current_price: 0,
              status: 'error',
              message: `杠杆交易预览失败: ${errorMessage}`,
              error: errorMessage
            };
          }
          
          console.log('pre_leverage_trade result:', functionResult);
          
        } else if (functionName === 'leverage_trade') {
          console.log('Calling leverage_trade with args:', functionArgs);
          
          try {
            if (!token) {
              throw new Error('User not authenticated - token required');
            }

            // 处理中文股票名称映射
            let targetSymbol = functionArgs.symbol;
            const chineseSymbol = functionArgs.symbol.toLowerCase();
            
            // 美股映射
            if (chineseSymbol.includes('苹果') || chineseSymbol.includes('apple')) {
              targetSymbol = 'AAPL';
            } else if (chineseSymbol.includes('特斯拉') || chineseSymbol.includes('tesla')) {
              targetSymbol = 'TSLA';
            } else if (chineseSymbol.includes('英伟达') || chineseSymbol.includes('nvidia')) {
              targetSymbol = 'NVDA';
            } else if (chineseSymbol.includes('微软') || chineseSymbol.includes('microsoft')) {
              targetSymbol = 'MSFT';
            } else if (chineseSymbol.includes('谷歌') || chineseSymbol.includes('google')) {
              targetSymbol = 'GOOGL';
            } else if (chineseSymbol.includes('亚马逊') || chineseSymbol.includes('amazon')) {
              targetSymbol = 'AMZN';
            }
            // 港股映射
            else if (chineseSymbol.includes('小米') || chineseSymbol.includes('xiaomi')) {
              targetSymbol = '1810';
            } else if (chineseSymbol.includes('粉笔') || chineseSymbol.includes('fenbi')) {
              targetSymbol = '2469';
            } else if (chineseSymbol.includes('腾讯') || chineseSymbol.includes('tencent')) {
              targetSymbol = '700';
            } else if (chineseSymbol.includes('阿里巴巴') || chineseSymbol.includes('alibaba')) {
              targetSymbol = '9988';
            } else if (chineseSymbol.includes('美团') || chineseSymbol.includes('meituan')) {
              targetSymbol = '3690';
            } else if (chineseSymbol.includes('比亚迪') || chineseSymbol.includes('byd')) {
              targetSymbol = '1211';
            } else {
              targetSymbol = functionArgs.symbol.toUpperCase();
            }

            // 获取当前股价用于计算保证金
            const stockData = await getStockQuote(targetSymbol);
            const currentPrice = stockData ? stockData.us_price || stockData.price : 100;
            
            // 计算保证金 = 数量 × 价格 ÷ 杠杆倍数
            const margin = (functionArgs.quantity * currentPrice) / functionArgs.leverage;
            
            // 构建杠杆交易请求数据
            const leverageData = {
              symbol: targetSymbol,
              side: functionArgs.side,
              leverage: functionArgs.leverage,
              quantity: functionArgs.quantity,
              market: functionArgs.market,
              currency: functionArgs.currency || 'USD',
              margin: margin,
              price: currentPrice,
              stopLossRatio: functionArgs.stopLossRatio,
              takeProfitRatio: functionArgs.takeProfitRatio
            };
            
            console.log('Sending leverage trade request to backend:', leverageData);
            
            const response = await fetch(`${TRADE_SERVER_URL}/trading/leverage/positions`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify(leverageData),
            });
            
            if (response.ok) {
              const leverageResult = await response.json();
              console.log('Backend leverage trade response:', leverageResult);
              
              functionResult = {
                position_id: leverageResult.data?.id || `LEV_${Date.now()}_${targetSymbol}`,
                symbol: targetSymbol,
                side: functionArgs.side,
                leverage: functionArgs.leverage,
                quantity: functionArgs.quantity,
                entry_price: currentPrice,
                margin_required: margin,
                market: functionArgs.market,
                status: leverageResult.data?.status || 'opened',
                execution_time: new Date().toISOString(),
                message: leverageResult.message || 'Leverage position opened successfully',
                backend_response: leverageResult,
                notional_value: functionArgs.quantity * currentPrice
              };
            } else {
              throw new Error(`Backend leverage trade failed: ${response.statusText}`);
            }
          } catch (error) {
            console.error('Leverage trade error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            
            // 出错时返回失败结果
            functionResult = {
              position_id: `LEV_FAILED_${Date.now()}_${functionArgs.symbol}`,
              symbol: functionArgs.symbol,
              side: functionArgs.side,
              leverage: functionArgs.leverage,
              quantity: functionArgs.quantity,
              entry_price: 0,
              margin_required: 0,
              status: 'failed',
              execution_time: new Date().toISOString(),
              message: `Leverage trade failed: ${errorMessage}`,
              error: errorMessage,
              notional_value: 0
            };
          }
          
          console.log('leverage_trade result:', functionResult);
        }

        // 特殊处理 leverage_trade 成功后的回复
        if (functionName === 'leverage_trade' && functionResult && 'status' in functionResult && functionResult.status === 'opened') {
          // 获取股票中文名称
          const getStockChineseName = (symbol: string) => {
            const symbolMap = {
              'AAPL': '苹果',
              'TSLA': '特斯拉', 
              'NVDA': '英伟达',
              'MSFT': '微软',
              'GOOGL': '谷歌',
              'AMZN': '亚马逊',
              '1810': '小米',
              '2469': '粉笔',
              '700': '腾讯',
              '0700': '腾讯',
              '9988': '阿里巴巴',
              '3690': '美团',
              '1211': '比亚迪',
              '9922': '九毛九'
            };
            return (symbolMap as any)[symbol] || symbol;
          };
          
          const stockName = getStockChineseName(functionResult.symbol);
          const currentPrice = functionResult.entry_price;
          const leverage = functionResult.leverage;
          const side = functionResult.side;
          const direction = side === 'buy' ? 'Long' : 'Short';
          
          // 从后端返回的数据中获取实际的止盈止损价格
          const backendData = functionResult.backend_response?.data;
          const stopLossPrice = backendData?.stopLossPrice || 0;
          const takeProfitPrice = backendData?.takeProfitPrice || 0;
          const liquidationPrice = backendData?.liquidationPrice || 0;
          
          // 计算止盈止损百分比
          // const stopLossPercent = currentPrice! > 0 ? (((stopLossPrice - currentPrice!) / currentPrice!) * 100).toFixed(1) : '0';
          // const takeProfitPercent = currentPrice! > 0 ? (((takeProfitPrice - currentPrice!) / currentPrice!) * 100).toFixed(1) : '0';

          // 构建成功消息
          const successMessageZh = `好的，交易完成 ✅\n\n${stockName} ${leverage}x ${direction} 已开仓\n\n开仓价格：$${(currentPrice || 0).toFixed(2)}\n止盈价格：$${takeProfitPrice.toFixed(2)} (+8%)\n止损价格：$${stopLossPrice.toFixed(2)} (-3%)\n清算价格：$${liquidationPrice.toFixed(2)}\n\n我会持续追踪${stockName}新闻，若出现止盈/止损信号会第一时间通知你。🚀`;
          
          const successMessageEn = `Great, trade completed ✅\n\n${functionResult.symbol} ${leverage}x ${direction} position opened\n\nEntry Price: $${(currentPrice || 0).toFixed(2)}\nTake Profit: $${takeProfitPrice.toFixed(2)} (+8%)\nStop Loss: $${stopLossPrice.toFixed(2)} (-3%)\nLiquidation Price: $${liquidationPrice.toFixed(2)}\n\nI'll continuously monitor ${functionResult.symbol} news and notify you immediately if take profit/stop loss signals appear. 🚀`;
          
          const successMessage = language === 'en' ? successMessageEn : successMessageZh;
          
          return NextResponse.json({
            message: successMessage,
            functionCall: {
              name: functionName,
              arguments: functionArgs,
              result: functionResult
            },
            timestamp: new Date().toISOString()
          });
        }

        // 特殊处理 pre_leverage_trade，返回两条消息
        if (functionName === 'pre_leverage_trade' && functionResult && 'status' in functionResult && functionResult.status === 'preview') {
          // 获取股票中文名称
          const getStockChineseName = (symbol: string) => {
            const symbolMap = {
              'AAPL': '苹果',
              'TSLA': '特斯拉', 
              'NVDA': '英伟达',
              'MSFT': '微软',
              'GOOGL': '谷歌',
              'AMZN': '亚马逊',
              '1810': '小米',
              '2469': '粉笔',
              '700': '腾讯',
              '0700': '腾讯',
              '9988': '阿里巴巴',
              '3690': '美团',
              '1211': '比亚迪',
              '9922': '九毛九',
              'FIGR': 'Figure Technology'
            };
            return (symbolMap as any)[symbol] || symbol;
          };
          const stockData = (functionResult as any).data;
          const stockName = getStockChineseName(stockData.symbol);
          const price = stockData.entry_price || stockData.current_price || 0;
          console.log('functionResult====:', functionResult);
          // 生成投顾风格的文字回复
          const advisorMessagesZh = [
            `${stockName}(${stockData.symbol})现在$${price.toFixed(2)}，我给您准备了一个${stockData.leverage}倍杠杆做多的预览。`,
            `最近${stockName}(${stockData.symbol})的市场表现值得关注，这个位置进场可以考虑风险和机会。您确认要开这个仓位吗？`,
            `${stockData.leverage}倍杠杆风险不小，但收益也可观。${stockName}(${stockData.symbol})这个价位还是有机会的。`,
            `这波我们主要抓市场情绪，别梭哈，短线吃波快钱就行。`,
          ];
          
          const advisorMessagesEn = [
            `${stockData.symbol} is currently at $${price.toFixed(2)}. I've prepared a ${stockData.leverage}x leverage long position preview for you.`,
            `${stockData.symbol}'s recent market performance is worth watching. This entry point offers both risks and opportunities. Would you like to confirm this position?`,
            `${stockData.leverage}x leverage carries significant risk, but the potential returns are attractive. ${stockData.symbol} at this price level still has good opportunities.`,
            `We're mainly capturing market sentiment here. Don't go all-in, just grab some quick profits on this short-term play.`,
          ];
          
          const advisorMessages = language === 'en' ? advisorMessagesEn : advisorMessagesZh;
          
          const randomAdvisorMessage = advisorMessages[Math.floor(Math.random() * advisorMessages.length)];
          
          return NextResponse.json({
            messages: [
              {
                type: 'leverage_order_card',
                data: functionResult
              },
              {
                type: 'text',
                content: randomAdvisorMessage
              }
            ],
            functionCall: {
              name: functionName,
              arguments: functionArgs,
              result: functionResult
            },
            timestamp: new Date().toISOString()
          });
        }

        // Send the tool result back to OpenAI for the final response
        const finalCompletion = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: [
            ...messages,
            {
              role: 'assistant',
              content: aiMessage.content,
              tool_calls: aiMessage.tool_calls
            },
            {
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify(functionResult)
            }
          ],
          max_tokens: 800,
          temperature: 0.7,
        });

        const finalResponse = finalCompletion.choices[0]?.message?.content;

        return NextResponse.json({
          message: finalResponse,
          functionCall: {
            name: functionName,
            arguments: functionArgs,
            result: functionResult
          },
          timestamp: new Date().toISOString()
        });
      }
    }

    // Regular response without function call
    return NextResponse.json({
      message: aiMessage.content,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('OpenAI API error:', error);
    return NextResponse.json(
      { error: 'Failed to get AI response' },
      { status: 500 }
    );
  }
}