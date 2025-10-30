'use client';

import React, { useState } from 'react';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { LeverageTradingPreview } from '@/components/leverage-trading-preview';

const LeveragePage = () => {
  const router = useRouter();
  const [selectedExample, setSelectedExample] = useState<string | null>(null);

  // 示例数据
  const examples = [
    {
      id: 'aapl-long',
      symbol: 'AAPL',
      symbolName: '苹果公司',
      symbolCode: 'AAPL.US',
      direction: 'long' as const,
      entryPrice: 175.50,
      entryPriceType: 'market' as const,
      leverage: 5,
      investment: 1000,
      currency: 'USDT',
      takeProfitPercent: 8,
      stopLossPercent: 3,
      holdingPeriod: '10个交易日',
      tradingFee: 0,
      fundingRate: 0.02,
      isFreeTrading: true
    },
    {
      id: 'tsla-short',
      symbol: 'TSLA',
      symbolName: '特斯拉',
      symbolCode: 'TSLA.US',
      direction: 'short' as const,
      entryPrice: 245.80,
      entryPriceType: 'market' as const,
      leverage: 3,
      investment: 2000,
      currency: 'USDT',
      takeProfitPercent: 5,
      stopLossPercent: 4,
      holdingPeriod: '5个交易日',
      tradingFee: 0,
      fundingRate: 0.015,
      isFreeTrading: true
    },
    {
      id: 'baba-long',
      symbol: 'BABA',
      symbolName: '阿里巴巴',
      symbolCode: 'BABA.US',
      direction: 'long' as const,
      entryPrice: 144.00,
      entryPriceType: 'market' as const,
      leverage: 10,
      investment: 500,
      currency: 'USDT',
      takeProfitPercent: 12,
      stopLossPercent: 5,
      holdingPeriod: '15个交易日',
      tradingFee: 0,
      fundingRate: 0.025,
      isFreeTrading: true
    },
    {
      id: 'nvda-long',
      symbol: 'NVDA',
      symbolName: '英伟达',
      symbolCode: 'NVDA.US',
      direction: 'long' as const,
      entryPrice: 450.25,
      entryPriceType: 'market' as const,
      leverage: 2,
      investment: 3000,
      currency: 'USDT',
      takeProfitPercent: 6,
      stopLossPercent: 2,
      holdingPeriod: '7个交易日',
      tradingFee: 0,
      fundingRate: 0.01,
      isFreeTrading: true
    }
  ];

  const handleConfirmOrder = (exampleId: string) => {
    setSelectedExample(exampleId);
    // 这里可以添加实际的订单确认逻辑
    console.log('确认订单:', exampleId);
    
    // 模拟订单处理
    setTimeout(() => {
      alert('订单已提交！');
      setSelectedExample(null);
    }, 1000);
  };

  const handleCancel = () => {
    setSelectedExample(null);
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      {/* 页面头部 */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold mb-2">杠杆交易预览</h1>
            <p className="text-gray-400">
              查看不同配置的杠杆交易示例，了解风险收益比和交易参数
            </p>
          </div>
        </div>

        {/* 功能说明 */}
        <div className="bg-gray-900 rounded-xl p-6 mb-8 border border-gray-800">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            杠杆交易说明
          </h2>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-300">
            <div>
              <h3 className="font-medium text-white mb-2">做多 (Long)</h3>
              <p>预期股价上涨时选择做多，通过杠杆放大收益。当股价上涨时获利，下跌时亏损。</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-2">做空 (Short)</h3>
              <p>预期股价下跌时选择做空，通过杠杆放大收益。当股价下跌时获利，上涨时亏损。</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-2">杠杆倍数</h3>
              <p>放大投资效果的倍数，同时放大收益和风险。杠杆越高，风险越大。</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-2">止盈止损</h3>
              <p>设置自动平仓条件，帮助控制风险和锁定收益。</p>
            </div>
          </div>
        </div>

        {/* 交易示例网格 */}
        <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {examples.map((example) => (
            <div key={example.id} className="relative">
              {/* 示例标签 */}
              <div className="flex items-center gap-2 mb-4">
                {example.direction === 'long' ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className="text-sm font-medium text-gray-300">
                  {example.direction === 'long' ? '做多示例' : '做空示例'}
                </span>
                <span className="text-xs bg-gray-800 px-2 py-1 rounded">
                  {example.leverage}x杠杆
                </span>
              </div>

              {/* 杠杆交易预览组件 */}
              <LeverageTradingPreview
                symbol={example.symbol}
                symbolName={example.symbolName}
                symbolCode={example.symbolCode}
                direction={example.direction}
                entryPrice={example.entryPrice}
                entryPriceType={example.entryPriceType}
                leverage={example.leverage}
                investment={example.investment}
                currency={example.currency}
                takeProfitPercent={example.takeProfitPercent}
                stopLossPercent={example.stopLossPercent}
                holdingPeriod={example.holdingPeriod}
                tradingFee={example.tradingFee}
                fundingRate={example.fundingRate}
                isFreeTrading={example.isFreeTrading}
                onConfirm={() => handleConfirmOrder(example.id)}
                onCancel={handleCancel}
              />
            </div>
          ))}
        </div>

        {/* 风险提示 */}
        <div className="mt-12 bg-gradient-to-r from-red-900/20 to-orange-900/20 border border-red-800/30 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-red-400 mb-3">⚠️ 风险提示</h3>
          <div className="text-sm text-gray-300 space-y-2">
            <p>• 杠杆交易具有高风险，可能导致快速且重大的损失</p>
            <p>• 杠杆倍数越高，风险越大，请根据自身风险承受能力选择合适的杠杆倍数</p>
            <p>• 市场波动可能导致强制平仓，请合理设置止损点</p>
            <p>• 过往表现不代表未来结果，请谨慎投资</p>
            <p>• 建议新手从低杠杆开始，逐步熟悉杠杆交易机制</p>
          </div>
        </div>

        {/* 页面底部信息 */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>以上为模拟交易示例，仅供学习参考</p>
          <p className="mt-1">实际交易请谨慎操作，注意风险控制</p>
        </div>
      </div>
    </div>
  );
};

export default LeveragePage;