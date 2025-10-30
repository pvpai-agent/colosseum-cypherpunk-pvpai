"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Coins, Gift, Users, Gamepad2, UserPlus } from "lucide-react"
import { useRouter } from "next/navigation"

export default function EarnPage() {
  const router = useRouter();
  
  const handleOpenTelegramGame = () => {
    window.open('https://t.me/PVPAIBot/pvpaigame', '_blank');
  };

  const handleOpenWhitepaper = () => {
    window.open('https://docs.pvpai.ai', '_blank');
  };

  const handleGoToInvite = () => {
    router.push('/invite');
  };

  return (
    <div className="min-h-screen bg-black pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
              Earn $PVP and Commissions
            </span>
          </h1>
          <p className="text-gray-400 text-lg">Earn generous rewards by inviting friends and participating in platform activities.</p>
        </div>

        <Card className="bg-gray-900/50 border-gray-800 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-white flex items-center">
              <Gift className="w-6 h-6 text-yellow-400 mr-3" />
              Invite Friends Rewards
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-300">
            <p>
              For each friend you invite, both you and your friend will receive <span className="font-bold text-yellow-400">50,000 $PVP</span> rewards.
            </p>
            <p>
              If your friend is a Telegram Premium user, both you and your friend will receive an additional <span className="font-bold text-green-400">50 $AI</span>.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-800 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-white flex items-center">
              <Users className="w-6 h-6 text-blue-400 mr-3" />
              Active User Cashback
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-300">
            <p>
              When your invited friend deposits more than <span className="font-bold text-white">500 USDT</span>, they will be considered an active user, and you will immediately receive a <span className="font-bold text-green-400">$5 cash</span> reward.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-800 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-white flex items-center">
              <UserPlus className="w-6 h-6 text-purple-400 mr-3" />
              Invite Friends
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-300">
            <p>
              Start inviting friends now and earn generous rewards! Share your referral link and get instant bonuses.
            </p>
            <Button 
              onClick={handleGoToInvite}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold"
            >
              🎁 Start Inviting Friends
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-800 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-white flex items-center">
              <Gamepad2 className="w-6 h-6 text-red-400 mr-3" />
              Join PVP AI Game
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-gray-300">
            <p>
              Ready to enter our AI gaming world? Click the button below to start your gaming journey and win more rewards!
            </p>
            <Button 
              onClick={handleOpenTelegramGame}
              className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-semibold"
            >
              📣 Earn $PVPAI Airdrop
            </Button>
          </CardContent>
        </Card>

        <div className="text-center mt-12">
          <p className="text-gray-500">
            📢 Want to learn more about points rules?
            <Button variant="link" className="text-purple-400" onClick={handleOpenWhitepaper}>
              View Our Whitepaper
            </Button>
          </p>
        </div>
      </div>
    </div>
  )
}
