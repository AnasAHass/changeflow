"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FolderKanban,
  Menu,
  Bell,
  LogOut,
  HardHat,
} from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    href: "/projects",
    icon: FolderKanban,
  },
]

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1 px-3">
      {navItems.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "border-l-2 border-blue-500 bg-slate-800 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function UserArea() {
  return (
    <div className="border-t border-slate-700 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
          JW
        </div>
        <div className="flex-1 truncate">
          <p className="text-sm font-medium text-white">James Wilson</p>
          <p className="text-xs text-slate-400">Project Manager</p>
        </div>
        <button
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col bg-slate-900 text-white lg:flex">
        {/* Logo / Brand */}
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-700 px-6">
          <HardHat className="h-6 w-6 text-blue-500" />
          <span className="text-lg font-bold tracking-tight">ChangeFlow</span>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4">
          <NavLinks pathname={pathname} />
        </div>

        {/* User area */}
        <UserArea />
      </aside>

      {/* Mobile sidebar */}
      <MobileSidebar pathname={pathname} />
    </>
  )
}

export function MobileSidebar({ pathname }: { pathname: string }) {
  return (
    <div className="fixed left-0 top-0 z-40 flex h-14 w-full items-center border-b bg-white px-4 lg:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="mr-2">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Open menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 bg-slate-900 p-0 text-white">
          {/* Logo */}
          <div className="flex h-16 items-center gap-2.5 border-b border-slate-700 px-6">
            <HardHat className="h-6 w-6 text-blue-500" />
            <span className="text-lg font-bold tracking-tight">ChangeFlow</span>
          </div>

          {/* Navigation */}
          <div className="flex-1 py-4">
            <NavLinks pathname={pathname} />
          </div>

          {/* User area */}
          <div className="absolute bottom-0 left-0 right-0">
            <UserArea />
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile top bar brand */}
      <div className="flex items-center gap-2">
        <HardHat className="h-5 w-5 text-blue-600" />
        <span className="text-sm font-bold text-slate-900">ChangeFlow</span>
      </div>

      {/* Mobile notification bell */}
      <Button variant="ghost" size="icon" className="ml-auto">
        <Bell className="h-5 w-5 text-slate-600" />
        <span className="sr-only">Notifications</span>
      </Button>
    </div>
  )
}
