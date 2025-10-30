'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface MobileCardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  padding?: 'sm' | 'md' | 'lg'
  shadow?: boolean
  border?: boolean
}

const MobileCard: React.FC<MobileCardProps> = ({
  children,
  className,
  onClick,
  padding = 'md',
  shadow = true,
  border = true
}) => {
  const paddingClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  }

  return (
    <div
      className={cn(
        'bg-white rounded-lg transition-all duration-200',
        paddingClasses[padding],
        shadow && 'shadow-sm hover:shadow-md',
        border && 'border border-gray-200',
        onClick && 'cursor-pointer hover:bg-gray-50 active:bg-gray-100 min-h-[44px]',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export default MobileCard