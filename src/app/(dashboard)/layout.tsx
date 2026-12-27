'use client';

import { useDashboardSession } from '@/hooks/useAuth';
import { usePathname } from 'next/navigation'
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardNavbar } from '@/components/layout/Navbar';
import { MobileNav } from '@/components/layout/MobileNav';

import { overlayVariants, drawerVariants } from '@/lib/animations';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname=usePathname()
  useDashboardSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="workspace flex min-h-dvh bg-transparent text-[var(--foreground)]">
      {/* ── Desktop sidebar (always visible lg+) ────────────────────── */}
      <div className="sticky top-0 hidden h-dvh lg:flex lg:shrink-0">
        <Sidebar />
      </div>

      {/* ── Mobile sidebar drawer ────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Overlay */}
            <motion.div
              key="overlay"
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="fixed inset-0 z-50 bg-[rgba(30,15,0,0.55)] lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Drawer */}
            <motion.div
              key="drawer"
              variants={drawerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="fixed inset-y-0 left-0 z-50 flex lg:hidden"
            >
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content area ────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col max-lg:h-dvh">
        {/* Top navbar */}
        <DashboardNavbar onMenuOpen={() => setSidebarOpen(true)} />

        {/* Reserve space for mobile navigation outside the scrolling pane. */}
        <main key={pathname} className="relative flex-1 max-lg:overflow-y-auto">
          <div className="relative z-10 min-h-full p-4 sm:p-6 lg:p-8 lg:pb-8">{children}</div>
        </main>

        {/* Mobile bottom navigation */}
        <MobileNav />
      </div>
    </div>
  );
}
