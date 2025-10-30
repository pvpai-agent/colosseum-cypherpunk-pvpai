"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Zap } from "lucide-react"
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        router.push('/ai')
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-purple-900/20 to-cyan-900/20">
        <div className="absolute top-20 left-10 w-20 h-20 bg-cyan-500/20 rounded-full animate-float"></div>
        <div
          className="absolute top-40 right-20 w-16 h-16 bg-purple-500/20 rounded-full animate-float"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute bottom-40 left-20 w-12 h-12 bg-yellow-500/20 rounded-full animate-float"
          style={{ animationDelay: "4s" }}
        ></div>
      </div>

      <div className="relative z-10 max-w-md w-full space-y-8" style={{paddingTop: '60px'}}>
        <div className="text-center">
          <Link href="/" className="inline-flex items-center space-x-2 mb-8">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-black" />
            </div>
            <span className="text-2xl font-bold neon-text">PVPAI</span>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-gray-400">Login to your account to continue trading</p>
        </div>

        <Card className="bg-gray-900/50 border-gray-800 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-xl text-center text-white">Login Account</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <Auth
              supabaseClient={supabase}
              view="sign_in"
              appearance={{
                theme: ThemeSupa,
                variables: {
                  default: {
                    colors: {
                      brand: '#06b6d4',
                      brandAccent: '#0891b2',
                      brandButtonText: 'black',
                      defaultButtonBackground: 'transparent',
                      defaultButtonBackgroundHover: 'rgba(6, 182, 212, 0.1)',
                      defaultButtonBorder: 'rgba(6, 182, 212, 0.5)',
                      defaultButtonText: '#06b6d4',
                      dividerBackground: '#374151',
                      inputBackground: '#1f2937',
                      inputBorder: '#374151',
                      inputBorderHover: '#06b6d4',
                      inputBorderFocus: '#06b6d4',
                      inputText: 'white',
                      inputLabelText: '#d1d5db',
                      inputPlaceholder: '#9ca3af',
                      messageText: '#ef4444',
                      messageTextDanger: '#ef4444',
                      anchorTextColor: '#06b6d4',
                      anchorTextHoverColor: '#0891b2',
                    },
                    space: {
                      spaceSmall: '4px',
                      spaceMedium: '8px',
                      spaceLarge: '16px',
                      labelBottomMargin: '8px',
                      anchorBottomMargin: '4px',
                      emailInputSpacing: '4px',
                      socialAuthSpacing: '4px',
                      buttonPadding: '10px 15px',
                      inputPadding: '10px 15px',
                    },
                    fontSizes: {
                      baseBodySize: '14px',
                      baseInputSize: '14px',
                      baseLabelSize: '14px',
                      baseButtonSize: '14px',
                    },
                    fonts: {
                      bodyFontFamily: `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`,
                      buttonFontFamily: `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`,
                      inputFontFamily: `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`,
                      labelFontFamily: `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`,
                    },
                    borderWidths: {
                      buttonBorderWidth: '1px',
                      inputBorderWidth: '1px',
                    },
                    radii: {
                      borderRadiusButton: '6px',
                      buttonBorderRadius: '6px',
                      inputBorderRadius: '6px',
                    },
                  },
                },
                className: {
                  anchor: 'text-cyan-400 hover:text-cyan-300',
                  button: 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-black font-semibold',
                  container: 'space-y-4',
                  divider: 'my-4',
                  input: 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-cyan-500',
                  label: 'text-gray-300 text-sm font-medium',
                  loader: 'text-cyan-400',
                  message: 'text-red-400 text-sm',
                },
              }}
              theme="dark"
              providers={[]}
              redirectTo={mounted ? `${window.location.origin}/ai` : '/ai'}
              onlyThirdPartyProviders={false}
              magicLink={false}
              showLinks={true}
            />
            
            <div className="text-center mt-4">
              <span className="text-gray-400">Don't have an account?</span>{" "}
              <Link href="/auth/register" className="text-cyan-400 hover:text-cyan-300 font-semibold">
                Sign up now
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
