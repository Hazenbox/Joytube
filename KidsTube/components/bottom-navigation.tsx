"use client"

import Image from "next/image"

interface BottomNavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export default function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const tabs = [
    {
      id: "home",
      label: "Home",
      activeIcon: "/icons/home_active.svg",
      inactiveIcon: "/icons/home.svg",
    },
    {
      id: "shorts",
      label: "Shorts",
      activeIcon: "/icons/shorts-active.svg",
      inactiveIcon: "/icons/shorts-inactive.svg",
    },
    {
      id: "create",
      label: "",
      activeIcon: "/icons/add.png",
      inactiveIcon: "/icons/add.png",
    },
    {
      id: "library",
      label: "Library",
      activeIcon: "/icons/library_active.svg",
      inactiveIcon: "/icons/library.svg",
    },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border px-2 py-1 z-50">
      <div className="flex items-center justify-around w-full">
        {tabs
          .filter((tab) => tab.id !== "create")
          .map((tab) => {
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center p-2 flex-1 ${
                  isActive ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                <Image
                  src={isActive ? tab.activeIcon : tab.inactiveIcon}
                  alt={tab.label}
                  width={24}
                  height={24}
                  className="object-contain"
                />
                <span className="text-[10px] mt-1 truncate">{tab.label}</span>
              </button>
            )
          })}
      </div>
    </nav>
  )
}
