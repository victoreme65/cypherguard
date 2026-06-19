"use client"

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  ShieldCheck, 
  BarChart3,
  Network
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis 
} from 'recharts';
import { cn } from '@/lib/utils';

const chartData = [
  { name: 'Jan', value: 45000 },
  { name: 'Feb', value: 52000 },
  { name: 'Mar', value: 48000 },
  { name: 'Apr', value: 61000 },
  { name: 'May', value: 59000 },
  { name: 'Jun', value: 72000 },
];

const assets = [
  { name: 'Ethereum', symbol: 'ETH', balance: '2.45', value: '$8,124.50', change: '+12.4%', network: 'Mainnet' },
  { name: 'Solana', symbol: 'SOL', balance: '142.10', value: '$12,450.00', change: '+5.1%', network: 'Solana' },
  { name: 'USDC', symbol: 'USDC', balance: '5,000.00', value: '$5,000.00', change: '0.0%', network: 'Mainnet' },
  { name: 'Bitcoin', symbol: 'WBTC', balance: '0.12', value: '$10,240.20', change: '-2.3%', network: 'Mainnet' },
];

export default function Dashboard() {
  return (
    <AppLayout>
      <div className="bento-grid min-h-full">
        {/* Total Balance Card */}
        <Card className="col-span-12 lg:col-span-8 bg-card border-border/50 snap-transition">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Total Net Worth</p>
              <h3 className="text-4xl font-headline font-bold mt-1">$35,814.70</h3>
            </div>
            <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20 px-3 py-1">
              <TrendingUp className="w-3 h-3 mr-1" /> +24.8% (30d)
            </Badge>
          </CardHeader>
          <CardContent className="pt-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Network Status */}
        <Card className="col-span-12 lg:col-span-4 bg-card border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <Network className="w-5 h-5 text-accent" /> Network Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold">Ethereum</p>
                  <p className="text-[10px] text-muted-foreground">Mainnet</p>
                </div>
              </div>
              <Badge className="bg-green-500/10 text-green-500 border-none text-[10px]">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-accent" />
                </div>
                <div>
                  <p className="text-xs font-bold">Solana</p>
                  <p className="text-[10px] text-muted-foreground">Mainnet Beta</p>
                </div>
              </div>
              <Badge className="bg-green-500/10 text-green-500 border-none text-[10px]">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50 opacity-50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-orange-500" />
                </div>
                <div>
                  <p className="text-xs font-bold">Bitcoin</p>
                  <p className="text-[10px] text-muted-foreground">Lightning</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px]">Disabled</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Asset List */}
        <Card className="col-span-12 bg-card border-border/50 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" /> Portfolio Allocation
            </CardTitle>
            <div className="flex gap-2">
              <Badge variant="outline" className="cursor-pointer hover:bg-muted">Tokens</Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-muted opacity-50">NFTs</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/50 border-y border-border/50">
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Asset</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Network</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Balance</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Value</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Change</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {assets.map((asset) => (
                    <tr key={asset.symbol} className="hover:bg-muted/20 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center font-bold text-xs">
                            {asset.symbol}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{asset.name}</p>
                            <p className="text-xs text-muted-foreground font-code">{asset.symbol}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-[10px] rounded-sm">{asset.network}</Badge>
                      </td>
                      <td className="px-6 py-4 font-code text-sm">
                        {asset.balance} {asset.symbol}
                      </td>
                      <td className="px-6 py-4 font-bold text-sm">
                        {asset.value}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "text-xs font-bold",
                          asset.change.startsWith('+') ? "text-green-400" : asset.change.startsWith('-') ? "text-red-400" : "text-muted-foreground"
                        )}>
                          {asset.change}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 hover:bg-primary/20 hover:text-primary rounded-lg transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                          <button className="p-2 hover:bg-accent/20 hover:text-accent rounded-lg transition-colors">
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
