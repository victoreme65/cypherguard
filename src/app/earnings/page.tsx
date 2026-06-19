"use client"

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  Activity, 
  ShieldCheck, 
  Zap, 
  ArrowUpRight, 
  History, 
  Plus,
  RefreshCcw,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip
} from 'recharts';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';

const earningsData = [
  { time: '00:00', amount: 0.024 },
  { time: '04:00', amount: 0.031 },
  { time: '08:00', amount: 0.028 },
  { time: '12:00', amount: 0.045 },
  { time: '16:00', amount: 0.039 },
  { time: '20:00', amount: 0.052 },
  { time: '23:59', amount: 0.048 },
];

const networks = [
  { name: 'Bitcoin', symbol: 'BTC', rewards: '0.452 BTC', status: 'Verifying', icon: '₿' },
  { name: 'Litecoin', symbol: 'LTC', rewards: '12.45 LTC', status: 'Active', icon: 'Ł' },
  { name: 'Kaspa', symbol: 'KAS', rewards: '45,200 KAS', status: 'Optimizing', icon: 'K' },
  { name: 'Monero', symbol: 'XMR', rewards: '2.14 XMR', status: 'Syncing', icon: 'M' },
];

export default function EarningsHub() {
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [liveCounter, setLiveCounter] = useState(35814.70);
  const firestore = useFirestore();

  const rewardsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rewards'), orderBy('timestamp', 'desc'), limit(10));
  }, [firestore]);

  const { data: dbRewards, loading: rewardsLoading } = useCollection(rewardsQuery);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveCounter(prev => prev + (Math.random() * 0.05));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSync = () => {
    setIsSyncing(true);
    setSyncProgress(0);
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  return (
    <AppLayout>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-headline font-bold">Earnings Intelligence</h1>
            <p className="text-muted-foreground mt-1">Autonomous monitoring of multi-chain rewards and staking yields.</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSync} disabled={isSyncing} variant="outline" className="border-border/50 bg-card gap-2">
              <RefreshCcw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
              Sync Networks
            </Button>
            <Button className="bg-primary hover:bg-primary/90 gap-2 font-bold shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              Add Reward Source
            </Button>
          </div>
        </header>

        {/* Top Stats Bento */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-card border-border/50 shadow-xl shadow-primary/5">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Current Net Rewards</p>
              <h3 className="text-3xl font-headline font-bold mt-2 text-accent">${liveCounter.toFixed(2)}</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-green-500 font-bold">
                <TrendingUp className="w-3 h-3" /> +14.2% Growth
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Verified Events</p>
              <h3 className="text-3xl font-headline font-bold mt-2">{dbRewards?.length || 0}</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-primary font-bold">
                <ShieldCheck className="w-3 h-3" /> 100% On-Chain
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Sources</p>
              <h3 className="text-3xl font-headline font-bold mt-2">12</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-blue-500 font-bold">
                <Activity className="w-3 h-3" /> Monitoring
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Network Latency</p>
              <h3 className="text-3xl font-headline font-bold mt-2">84ms</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-accent font-bold">
                <Zap className="w-3 h-3" /> Real-Time
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Chart Card */}
          <Card className="lg:col-span-8 bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline">Autonomous Yield Analytics</CardTitle>
                <CardDescription>24-hour reward distribution across all connected pools.</CardDescription>
              </div>
              <History className="w-5 h-5 text-muted-foreground opacity-50" />
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={earningsData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }}
                  />
                  <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Network Activity Sidebar */}
          <Card className="lg:col-span-4 bg-card border-border/50">
            <CardHeader>
              <CardTitle className="font-headline">Network Intelligence</CardTitle>
              <CardDescription>Real-time synchronization status.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {networks.map((net) => (
                <div key={net.symbol} className="p-4 rounded-xl bg-muted/20 border border-border/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-card border border-border/50 flex items-center justify-center font-bold text-sm">
                        {net.icon}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{net.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{net.symbol}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={cn(
                      "text-[9px] uppercase font-bold",
                      net.status === 'Active' ? 'text-green-500 border-green-500/20 bg-green-500/5' : 'text-blue-500 border-blue-500/20 bg-blue-500/5'
                    )}>
                      {net.status}
                    </Badge>
                  </div>
                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-[10px] text-muted-foreground font-bold">Unverified Rewards</span>
                    <span className="text-sm font-code font-bold text-accent">{net.rewards}</span>
                  </div>
                  <Progress value={net.status === 'Active' ? 100 : Math.random() * 80} className="h-1" />
                </div>
              ))}
              
              <div className="pt-4 border-t border-border/50">
                <div className="p-4 bg-accent/5 rounded-xl border border-accent/20 flex gap-4">
                  <div className="p-2 bg-accent/10 rounded-lg shrink-0">
                    <Cpu className="w-5 h-5 text-accent" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-accent">Optimization Suggestion</p>
                    <p className="text-[10px] leading-relaxed text-muted-foreground">Kaspa pool hashrate is 12% above average. Re-allocating mining vectors for maximum efficiency.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Verification Log Table */}
        <Card className="bg-card border-border/50">
          <CardHeader>
             <CardTitle className="font-headline">Blockchain Verification Layer</CardTitle>
             <CardDescription>Legitimate blockchain-verified reward records with audit trails.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/30">
                    <th className="p-4 font-bold uppercase tracking-wider text-muted-foreground">Verification ID</th>
                    <th className="p-4 font-bold uppercase tracking-wider text-muted-foreground">Source</th>
                    <th className="p-4 font-bold uppercase tracking-wider text-muted-foreground">Asset</th>
                    <th className="p-4 font-bold uppercase tracking-wider text-muted-foreground">Amount</th>
                    <th className="p-4 font-bold uppercase tracking-wider text-muted-foreground">Network Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {dbRewards?.map((reward) => (
                    <tr key={reward.id} className="hover:bg-muted/10 transition-colors">
                      <td className="p-4 font-code text-muted-foreground truncate max-w-[150px]">{reward.transactionHash}</td>
                      <td className="p-4 font-bold">{reward.source}</td>
                      <td className="p-4">
                        <Badge variant="secondary" className="rounded-sm uppercase">{reward.asset}</Badge>
                      </td>
                      <td className="p-4 font-code">{reward.amount} {reward.asset}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                           <CheckCircle2 className={cn("w-3 h-3", reward.status === 'verified' ? 'text-green-500' : 'text-yellow-500')} />
                           <span className={cn("font-bold uppercase tracking-tighter", reward.status === 'verified' ? 'text-green-500' : 'text-yellow-500')}>
                             {reward.status}
                           </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!dbRewards || dbRewards.length === 0) && !rewardsLoading && (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-muted-foreground italic">
                        No rewards recorded in the verification layer.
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
