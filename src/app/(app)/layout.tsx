import { Sidebar } from "@/components/domain/sidebar"
import { Breadcrumbs } from "@/components/domain/breadcrumbs"
import { Toaster } from "@/components/ui/toaster"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar (desktop: fixed left, mobile: sheet) */}
      <Sidebar />

      {/* Main content area */}
      <main className="ml-0 min-h-screen lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur-sm">
          <div className="flex h-14 items-center justify-between px-6 lg:px-8">
            {/* Breadcrumbs (hidden on mobile since mobile has its own top bar) */}
            <div className="hidden lg:block">
              <Breadcrumbs />
            </div>

            {/* Mobile spacer to account for fixed mobile header */}
            <div className="lg:hidden" />

            {/* Right side: notification bell (desktop only, mobile has its own) */}
            <div className="hidden lg:flex lg:items-center lg:gap-2">
              <button
                className="relative rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="View notifications"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                {/* Notification dot */}
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-600" />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="px-6 py-6 pt-16 lg:px-8 lg:py-8 lg:pt-8">
          {/* Mobile breadcrumbs below mobile header */}
          <div className="mb-4 lg:hidden">
            <Breadcrumbs />
          </div>

          {children}
        </div>
      </main>

      {/* Toast notifications */}
      <Toaster />
    </div>
  )
}
