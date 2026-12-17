'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('sidebar-collapsed') === 'true');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(
        'sidebar-collapsed',
        String(next)
      );

      return next;
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative selection:bg-[#61d9b9] selection:text-black transition-colors duration-200">
      {/* Campus Blueprint Grid Texture (40px) */}
      <div 
        className="pointer-events-none fixed inset-0 opacity-[0.05] dark:opacity-[0.04] z-0 text-[#0e7955] dark:text-[#61d9b9]" 
        style={{ 
          backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
        }} 
      />

      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        collapsed={collapsed}
        toggleSidebar={toggleSidebar}
      />

      {/* Main content — offset for sidebar */}
      <div className={`
          flex flex-col min-h-screen relative z-10
          transition-all duration-300 ease-in-out
          ${
            collapsed
              ? 'lg:pl-[72px]'
              : 'lg:pl-[244px]'
          }
        `}>
        {/* Topbar */}
        <Topbar onMobileMenuOpen={() => setMobileOpen(true)} />

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardShell;
