"use client"

import { LeverageTradingPreview } from "@/components/leverage-trading-preview"

export default function TestLeveragePage() {
  const handleConfirm = () => {
    console.log('确认订单')
    alert('订单已确认！')
  }

  const handleCancel = () => {
    console.log('取消订单')
    alert('订单已取消！')
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">
          杠杆交易预览组件测试
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* 做多示例 */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">做多示例</h2>
            <LeverageTradingPreview
              symbol="BABA"
              symbolCode="BABA.US"
              symbolName="阿里巴巴"
              direction="long"
              entryPrice={144}
              entryPriceType="market"
              leverage={5}
              investment={200}
              currency="USDT"
              takeProfitPercent={8}
              stopLossPercent={-3}
              holdingPeriod="10个交易日"
              tradingFee={0}
              fundingRate={0.02}
              isFreeTrading={true}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
            />
          </div>

          {/* 做空示例 */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">做空示例</h2>
            <LeverageTradingPreview
              symbol="AAPL"
              symbolCode="AAPL.US"
              symbolName="苹果公司"
              direction="short"
              entryPrice={180.5}
              entryPriceType="limit"
              leverage={10}
              investment={500}
              currency="USDT"
              takeProfitPercent={5}
              stopLossPercent={-2}
              holdingPeriod="5个交易日"
              tradingFee={2.5}
              fundingRate={0.03}
              isFreeTrading={false}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
            />
          </div>
        </div>
        
        {/* 响应式测试 */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-white mb-4 text-center">响应式测试</h2>
          <div className="max-w-sm mx-auto">
            <LeverageTradingPreview
              symbol="TSLA"
              symbolCode="TSLA.US"
              symbolName="特斯拉"
              direction="long"
              entryPrice={250.75}
              entryPriceType="market"
              leverage={3}
              investment={1000}
              currency="USDT"
              takeProfitPercent={12}
              stopLossPercent={-5}
              holdingPeriod="15个交易日"
              tradingFee={0}
              fundingRate={0.025}
              isFreeTrading={true}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
            />
          </div>
        </div>
      </div>
    </div>
  )
}