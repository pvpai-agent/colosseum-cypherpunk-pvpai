// 测试新的context参数功能
const testContextAPI = async () => {
  const baseUrl = 'http://localhost:3000';
  
  // 测试场景1: 用户说"投一点"，传入阿里巴巴的context
  const testCase1 = {
    message: '投一点',
    contactId: 'james',
    context: {
      symbol: 'BABA',
      action: 'leverage_trade',
      leverage: 5,
      side: 'buy',
      quantity: 100
    },
    conversationHistory: [
      {
        role: 'assistant',
        content: '阿里马上要上线团购业务，直接对标美团的核心盘。你要不要跟着投一点？😏'
      }
    ]
  };
  
  // 测试场景2: 用户说"做空美团"，传入美团的context
  const testCase2 = {
    message: '做空美团',
    contactId: 'james',
    context: {
      symbol: '3690',
      action: 'pre_leverage_trade',
      leverage: 3,
      side: 'sell',
      quantity: 50
    }
  };
  
  console.log('测试用例1: 用户回复"投一点"，context包含阿里巴巴信息');
  console.log('请求数据:', JSON.stringify(testCase1, null, 2));
  
  try {
    const response1 = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testCase1)
    });
    
    const result1 = await response1.json();
    console.log('\n响应结果1:');
    console.log(JSON.stringify(result1, null, 2));
    
    // 检查是否调用了正确的function call
    if (result1.functionCall) {
      console.log(`✅ 测试1通过: AI正确调用了${result1.functionCall.name}函数`);
      console.log(`   - 股票代码: ${result1.functionCall.arguments.symbol}`);
      console.log(`   - 杠杆倍数: ${result1.functionCall.arguments.leverage}x`);
      console.log(`   - 交易方向: ${result1.functionCall.arguments.side}`);
      if (result1.functionCall.result && result1.functionCall.result.status === 'failed') {
        console.log(`   - 注意: 交易失败，原因: ${result1.functionCall.result.error}`);
      }
    } else {
      console.log('❌ 测试1失败: AI没有调用预期的函数');
    }
    
  } catch (error) {
    console.error('测试1出错:', error);
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  console.log('测试用例2: 用户说"做空美团"，context包含美团信息');
  console.log('请求数据:', JSON.stringify(testCase2, null, 2));
  
  try {
    const response2 = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testCase2)
    });
    
    const result2 = await response2.json();
    console.log('\n响应结果2:');
    console.log(JSON.stringify(result2, null, 2));
    
    // 检查是否调用了正确的function call
    if (result2.functionCall) {
      console.log(`✅ 测试2通过: AI正确调用了${result2.functionCall.name}函数`);
      if (result2.functionCall.name === 'pre_leverage_trade' && result2.functionCall.result && result2.functionCall.result.type === 'leverage_order_card') {
        console.log(`   - 股票代码: ${result2.functionCall.result.data.symbol}`);
        console.log(`   - 杠杆倍数: ${result2.functionCall.result.data.leverage}x`);
        console.log(`   - 交易方向: ${result2.functionCall.result.data.side}`);
        console.log(`   - 保证金: $${result2.functionCall.result.data.margin_required}`);
      } else {
        console.log(`   - 函数参数: ${JSON.stringify(result2.functionCall.arguments)}`);
      }
    } else {
      console.log('❌ 测试2失败: AI没有调用预期的函数');
    }
    
  } catch (error) {
    console.error('测试2出错:', error);
  }
};

// 运行测试
testContextAPI().catch(console.error);

console.log('Context API测试开始...');
console.log('确保开发服务器正在运行: pnpm dev');
console.log('然后运行: node test-context-api.js');