'use client'

import React, { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import Image from 'next/image'

interface QRCodeWithLogoProps {
  value?: string
  inviteCode?: string
  size?: number
  logoSrc?: string
  logoSize?: number
  className?: string
}

const QRCodeWithLogo: React.FC<QRCodeWithLogoProps> = ({
  value,
  inviteCode,
  size = 94,
  logoSrc = '/share/qrcodelogo.png',
  logoSize = 24,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('')

  // Generate the invitation URL
  const getInviteUrl = () => {
    if (value) return value
    if (inviteCode && typeof window !== 'undefined') {
      return `${window.location.origin}/?code=${inviteCode}`
    }
    return 'https://trade.pvpai.ai' // fallback
  }

  useEffect(() => {
    const generateQRCode = async () => {
      if (!canvasRef.current) return

      const qrValue = getInviteUrl()

      try {
        // Generate QR code
        const canvas = canvasRef.current
        await QRCode.toCanvas(canvas, qrValue, {
          width: size,
          margin: 1,
          color: {
            dark: '#0F172A',
            light: '#FFFFFF'
          }
        })

        // Get the canvas context
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Create logo image
        const logoImg = new window.Image()
        logoImg.crossOrigin = 'anonymous'
        
        logoImg.onload = () => {
          // Calculate logo position (center)
          const logoX = (size - logoSize) / 2
          const logoY = (size - logoSize) / 2

          // Draw white background circle for logo
          ctx.fillStyle = '#FFFFFF'
          ctx.beginPath()
          ctx.arc(size / 2, size / 2, logoSize / 2 + 2, 0, 2 * Math.PI)
          ctx.fill()

          // Draw logo
          ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize)

          // Convert canvas to data URL
          setQrCodeDataUrl(canvas.toDataURL())
        }

        logoImg.onerror = () => {
          // If logo fails to load, just use the QR code without logo
          setQrCodeDataUrl(canvas.toDataURL())
        }

        logoImg.src = logoSrc
      } catch (error) {
        console.error('Error generating QR code:', error)
      }
    }

    generateQRCode()
  }, [value, inviteCode, size, logoSrc, logoSize])

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
        width={size}
        height={size}
      />
      {qrCodeDataUrl && (
        <div className="relative flex h-[94px] w-[94px] items-center justify-center border border-[#E2E8F0] bg-white shadow-[0_28px_56px_rgba(15,17,21,0.14)] overflow-hidden">
          <Image
            src={qrCodeDataUrl}
            alt="QR Code"
            width={size}
            height={size}
            // className="rounded-[20px]"
          />
        </div>
      )}
    </div>
  )
}

export default QRCodeWithLogo