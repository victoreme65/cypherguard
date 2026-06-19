
"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FlaskConical, 
  FileCode2, 
  Settings2, 
  ShieldCheck, 
  SendHorizontal, 
  Wallet,
  Cpu,
  Zap,
  Fingerprint
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

const navItems = [
  { icon: LayoutDashboard, label: 'Portfolio', href: '/' },
  { icon: Zap, label: 'Earnings Hub', href: '/earnings' },
  { icon: SendHorizontal, label: 'Gateway', href: '/gateway' },
  { icon: ShieldCheck, label: 'Transaction Insight', href: '/insight' },
  { icon: FlaskConical, label: 'Validation Lab', href: '/lab' },
  { icon: FileCode2, label: 'QA Generator', href: '/qa-generator' },
  { icon: Settings2, label: 'Management', href: '/institutional' },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <Sidebar className="border-r border-border/50">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                <ShieldCheck className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline font-bold text-lg tracking-tight">CypherGuard</span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Security Ecosystem</span>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-3 py-4">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                      pathname === item.href 
                        ? "bg-primary/10 text-accent font-medium shadow-sm" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Link href={item.href}>
                      <item.icon className="w-5 h-5" strokeWidth={2} />
                      <span className="font-body">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-6 border-t border-border/50">
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <Fingerprint className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">Master Account Linked</span>
              </div>
              <p className="text-[9px] text-muted-foreground font-code truncate">Seed: ozone donkey toast mobile...</p>
              <div className="mt-2 w-full bg-secondary h-1 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-full" />
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex flex-col flex-1 overflow-auto">
          <header className="h-16 border-b border-border/50 flex items-center justify-between px-8 bg-background/50 backdrop-blur-md sticky top-0 z-10">
             <div className="flex items-center gap-4">
                <h2 className="font-headline font-semibold text-xl">
                  {navItems.find(n => n.href === pathname)?.label || 'CypherGuard'}
                </h2>
             </div>
             <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/50 rounded-full border border-border/50">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-medium text-muted-foreground">Network Intel: ACTIVE</span>
                </div>
                <div className="flex items-center gap-2 p-1.5 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                  <Wallet className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold font-code">0x3F...0BE</span>
                </div>
             </div>
          </header>
          <main className="p-8 flex-1">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
