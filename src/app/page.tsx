"use client"

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  ArrowUpRight, 
  Wallet as WalletIcon, 
  ShieldCheck, 
  BarChart3,
  Network
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis 
} from 'recharts';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';

const chartData = [
  { name: 'Jan', value: 45000 },
  { name: 'Feb', value: 52000 },
  { name: 'Mar', value: 48000 },
  { name: 'Apr', value: 61000 },
  { name: 'May', value: 59000 },
  { name: 'Jun', value: 72000 },
];

export default function Dashboard() {
  const firestore = useFirestore();

  const walletsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'wallets'));
  }, [firestore]);

  const { data: dbWallets, loading: walletsLoading } = useCollection(walletsQuery);

  const totalBalance = dbWallets?.reduce((acc, wallet) => acc + parseFloat(wallet.balance || '0'), 0) || 0;

  return (
    <AppLayout>
      <div className="bento-grid min-h-full">
        {/* Total Balance Card */}
        <Card className="col-span-12 lg:col-span-8 bg-card border-border/50 snap-transition">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Total Net Worth (ETH)</p>
              <h3 className="text-4xl font-headline font-bold mt-1">
                {walletsLoading ? '...' : totalBalance.toFixed(4)} ETH
              </h3>
            </div>
            <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20 px-3 py-1">
              <TrendingUp className="w-3 h-3 mr-1" /> Live from Chain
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
          </CardContent>
        </Card>

        {/* Asset List */}
        <Card className="col-span-12 bg-card border-border/50 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" /> Portfolio Allocation
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/50 border-y border-border/50">
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Address / Label</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Network</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Balance</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {dbWallets?.map((wallet) => (
                    <tr key={wallet.id} className="hover:bg-muted/20 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center font-bold text-xs uppercase">
                            {wallet.network?.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-sm truncate max-w-[200px]">{wallet.label || 'Unnamed Wallet'}</p>
                            <p className="text-xs text-muted-foreground font-code truncate max-w-[200px]">{wallet.address}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-[10px] rounded-sm uppercase">{wallet.network}</Badge>
                      </td>
                      <td className="px-6 py-4 font-code text-sm font-bold text-accent">
                        {wallet.balance} {wallet.network === 'ETH' ? 'ETH' : wallet.network}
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
                  {(!dbWallets || dbWallets.length === 0) && !walletsLoading && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground italic">
                        No connected wallets found. Use the Intel Engine to discover vulnerable vectors.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
