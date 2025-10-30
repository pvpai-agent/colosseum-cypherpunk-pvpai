'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface Column {
  key: string
  label: string
  width?: string
  align?: 'left' | 'center' | 'right'
  render?: (value: any, row: any) => React.ReactNode
}

interface MobileTableProps {
  columns: Column[]
  data: any[]
  className?: string
  onRowClick?: (row: any, index: number) => void
  loading?: boolean
  emptyMessage?: string
}

const MobileTable: React.FC<MobileTableProps> = ({
  columns,
  data,
  className,
  onRowClick,
  loading = false,
  emptyMessage = 'No data available'
}) => {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="animate-pulse space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className={cn('space-y-3', className)}>
      {data.map((row, index) => (
        <div
          key={index}
          className={cn(
            'bg-white rounded-lg border border-gray-200 p-4 space-y-3',
            'transition-all duration-200',
            onRowClick && 'cursor-pointer hover:bg-gray-50 active:bg-gray-100 min-h-[44px]'
          )}
          onClick={() => onRowClick?.(row, index)}
        >
          {columns.map((column) => {
            const value = row[column.key]
            const displayValue = column.render ? column.render(value, row) : value

            return (
              <div key={column.key} className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600 min-w-0 flex-shrink-0">
                  {column.label}:
                </span>
                <span 
                  className={cn(
                    'text-sm text-gray-900 ml-2 min-w-0',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right'
                  )}
                >
                  {displayValue}
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default MobileTable