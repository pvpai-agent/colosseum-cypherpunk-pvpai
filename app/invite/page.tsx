"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Copy, Info, Share, MessageCircle, Gift, Award, RefreshCw } from "lucide-react"
import { useInviteSystem } from "@/hooks/use-invite"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"

export default function InvitePage() {
  const {
    userInfo,
    commissionSummary,
    inviteStatistics,
    inviteCode,
    isLoading,
    error,
    copyInviteLink,
    copyInviteCode,
    shareToTelegram,
    shareToX,
    refetch,
  } = useInviteSystem()

  console.log('🏠 InvitePage - Received data:', {
    commissionSummary,
    totalReferrals: commissionSummary?.totalReferrals,
    isLoading,
    error
  })

  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const neonButtonStyles = "bg-[#F3FF2B] text-black hover:bg-[#E8F500]"

  const handleCopyLink = () => {
    if (inviteCode) {
      copyInviteLink(inviteCode)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  const handleCopyCode = () => {
    if (inviteCode) {
      copyInviteCode(inviteCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    }
  }

  const handleShareTelegram = () => {
    if (inviteCode) {
      shareToTelegram(inviteCode)
    }
  }

  const handleShareX = () => {
    if (inviteCode) {
      shareToX(inviteCode)
    }
  }

  const handleUpgradeLevel = () => {
    toast.info('Coming Soon', {duration: 1500})
  }

  const handleContactSupport = () => {
    toast.info('Coming Soon', {duration: 1500})
  }

  const referralUrl = inviteCode ? `${window.location.origin}/?code=${inviteCode}` : ''

  // 显示错误信息
  useEffect(() => {
    if (error) {
      toast.error(error)
    }
  }, [error])

  return (
    <div className="min-h-screen bg-white" style={{ paddingTop: "75px" }}>
      <main className="px-6 pb-20 lg:px-24">
        <div className="max-w-6xl mx-auto">
          <header className="mb-16 flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-semibold tracking-tight text-black">Invite &amp; Earn</h1>
              <p className="mt-3 text-xl text-gray-600">
                Invite friends, get USDT rewards when they start trading.
              </p>
            </div>
            <Button
              onClick={refetch}
              disabled={isLoading}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </header>

          <section className="grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-3xl border border-gray-200 bg-white shadow-sm">
              <div className="flex flex-col gap-8 p-10">
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                    <Gift className="h-5 w-5" />
                  </div>
                  <span className="text-lg font-medium">Total Referral Earnings</span>
                </div>

                <div>
                  {isLoading ? (
                    <Skeleton className="h-16 w-48 mb-6" />
                  ) : (
                    <p className="text-[52px] font-semibold leading-none text-black">
                      {commissionSummary?.totalEarned?.toFixed(2) || '0.00'} USDT
                    </p>
                  )}
                  {/* Hidden: Withdrawn and Available to Withdraw sections
                  <div className="mt-6 grid gap-8 text-black sm:grid-cols-2">
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500">Withdrawn</p>
                      {isLoading ? (
                        <Skeleton className="h-8 w-24" />
                      ) : (
                        <p className="text-2xl font-semibold">
                          {commissionSummary?.totalWithdrawn?.toFixed(2) || '0.00'} USDT
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500">Available to Withdraw</p>
                      {isLoading ? (
                        <Skeleton className="h-8 w-24 mb-3" />
                      ) : (
                        <p className="text-2xl font-semibold">
                          {commissionSummary?.availableToWithdraw?.toFixed(2) || '0.00'} USDT
                        </p>
                      )}
                      <Button 
                        className={`${neonButtonStyles} mt-3 h-11 rounded-full px-8 text-sm font-medium`}
                        disabled={!commissionSummary?.availableToWithdraw || commissionSummary.availableToWithdraw <= 0}
                      >
                        Withdraw
                      </Button>
                    </div>
                  </div>
                  */}
                </div>

                <div className="text-lg text-gray-600">
                  My Referrals: {isLoading ? (
                    <Skeleton className="inline-block h-6 w-8" />
                  ) : (
                    <span className="font-semibold text-black">
                      {commissionSummary?.totalReferrals || 0}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-10">
              <div className="rounded-3xl border border-gray-200 bg-white p-10 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                      <Award className="h-5 w-5" />
                    </div>
                    <span className="text-lg font-medium">Ambassador Level</span>
                  </div>
                  {/* <Info className="h-4 w-4 text-gray-400" /> */}
                </div>

                <div className="mt-6 space-y-4">
                  {isLoading ? (
                    <>
                      <Skeleton className="h-9 w-32" />
                      <Skeleton className="h-5 w-64" />
                      <Skeleton className="h-11 w-48" />
                    </>
                  ) : (
                    <>
                      <h2 className="text-3xl font-semibold text-black">
                        Default Level
                      </h2>
                      <p className="text-gray-600">
                        Invite friends and earn commission from their trading activities.
                      </p>
                      <div className="flex items-center gap-3">
                        <Button 
                          onClick={handleUpgradeLevel}
                          className={`${neonButtonStyles} h-11 rounded-full px-8 text-sm font-medium`}
                        >
                          Upgrade Level
                        </Button>
                        <Button 
                          onClick={handleContactSupport}
                          className={`${neonButtonStyles} h-11 rounded-full px-8 text-sm font-medium`}
                        >
                          Contact support
                        </Button>
                        {/* <span className="text-sm text-gray-500">Contact support</span> */}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-gray-200 bg-white p-10 shadow-sm">
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                    <Share className="h-5 w-5" />
                  </div>
                  <span className="text-lg font-medium">Your Referral Link</span>
                </div>

                <div className="mt-6 space-y-6">
                  {isLoading ? (
                    <>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Skeleton className="flex-1 h-12 rounded-2xl" />
                        <Skeleton className="h-11 w-20 rounded-full" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-8 w-32" />
                        <Skeleton className="h-8 w-8 rounded-full" />
                      </div>
                      <div className="flex gap-3">
                        <Skeleton className="flex-1 h-11 rounded-full" />
                        <Skeleton className="flex-1 h-11 rounded-full" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="flex-1 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
                          {referralUrl || 'Loading...'}
                        </div>
                        <Button 
                          onClick={handleCopyLink} 
                          disabled={!inviteCode}
                          className={`${neonButtonStyles} h-11 rounded-full px-6 text-sm font-medium flex items-center gap-2 justify-center`}
                        >
                          <Copy className="h-4 w-4" />
                          {copiedLink ? "Copied" : "Copy"}
                        </Button>
                      </div>

                      <div className="flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:items-center">
                        <span>Referral code:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-base text-black">
                            {inviteCode || 'Loading...'}
                          </span>
                          <button
                            onClick={handleCopyCode}
                            disabled={!inviteCode}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                            aria-label="Copy referral code"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          {copiedCode && <span className="text-xs text-gray-400">Copied</span>}
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                        <Button 
                          onClick={handleShareTelegram}
                          disabled={!inviteCode}
                          className="flex-1 h-11 rounded-full bg-[#2BA2E8] text-white hover:bg-[#1F8CCB] flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                        >
                          <MessageCircle className="h-4 w-4" />
                          Telegram
                        </Button>
                        <Button 
                          onClick={handleShareX}
                          disabled={!inviteCode}
                          className="flex-1 h-11 rounded-full bg-black text-white hover:bg-gray-900 flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                        >
                          <span className="text-lg">𝕏</span>
                          X
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
