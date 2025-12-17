"use client"

import { ReactNode } from 'react'

interface TabNavigationProps<T extends string> {
  tabs: {
    id: T
    label: string
    icon?: ReactNode
  }[]
  activeTab: T
  onTabChange: (tabId: T) => void
  className?: string
}

export default function TabNavigation<T extends string>({ tabs, activeTab, onTabChange, className = "" }: TabNavigationProps<T>) {
  return (
    <div className={`flex gap-2 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center justify-center px-4 py-2 rounded-full transition-all duration-200 ${
            activeTab === tab.id 
              ? 'bg-white text-black shadow-sm' 
              : 'bg-[#272727] text-white hover:bg-[#3a3a3a]'
          }`}
        >
          {tab.icon && <span className="mr-2">{tab.icon}</span>}
          <span className="text-xs font-normal">{tab.label}</span>
        </button>
      ))}
    </div>
  )
}
