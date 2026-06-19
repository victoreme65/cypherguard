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
  Cpu,
  BarChart3,
  Clock,
  ArrowDownToLine,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';

const earningsData = [
  { time: '00:00', btc: 0.024, ltc: 0.45, doge: 120 },
  { time: '04:00', btc: 0.031, ltc: 0.52, doge: 145 },
  { time: '08:00', btc: 0.028, ltc: 0.48, doge: 132 },
  { time: '12:00', btc: 0.045, ltc: 0.65, doge: 198 },
  { time: '16:00', btc: 0.039, ltc: 0.59, doge: 176 },
  { time: '20:00', btc: 0.052, ltc: 0.72, doge: 215 },
  { time: '23:59', btc: 0.048, ltc: 0.68, doge: 194 },
];

const networks = [
  { name: 'Bitcoin', symbol: 'BTC', rewards: '0.452 BTC', status: 'Verifying', icon: '₿', progress: 85 },
  { name: 'Litecoin', symbol: 'LTC', rewards: '12.45 LTC', status: 'Active', icon: 'Ł', progress: 100 },
  { name: 'Kaspa', symbol: 'KAS', rewards: '45,200 KAS', status: 'Optimizing', icon: 'K', progress: 92 },
  { name: 'Dogecoin', symbol: 'DOGE', rewards: '8,420 DOGE', status: 'Active', icon: 'Ð', progress: 100 },
  { name: 'Monero', symbol: 'XMR', rewards: '2.14 XMR', status: 'Syncing', icon: 'M', progress: 45 },
];

export default function EarningsHub() {
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [liveCounter, setLiveCounter] = useState(35814.70);
  const firestore = useFirestore();

  const rewardsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rewards'), orderBy('timestamp', 'desc'), limit(15));
  }, [firestore]);

  const { data: dbRewards, loading: rewardsLoading } = useCollection(rewardsQuery);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveCounter(prev => prev + (Math.random() * 0.15));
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
        return prev + 5;
      });
    }, 150);
  };

  const simulateReward = () => {
    if (!firestore) return;
    const assets = ['BTC', 'LTC', 'DOGE', 'KAS', 'XMR'];
    const asset = assets[Math.floor(Math.random() * assets.length)];
    const rewardData = {
      transactionHash: '0x' + Math.random().toString(16).slice(2, 42),
      amount: (Math.random() * 10).toFixed(4),
      asset,
      network: asset,
      blockHeight: 21904582 + Math.floor(Math.random() * 1000),
      status: 'verified',
      timestamp: new Date().toISOString(),
      source: 'Mining Pool X'
    };

    addDoc(collection(firestore, 'rewards'), rewardData);
  };

  return (
    <AppLayout>
      <div className="space-y-8 max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-headline font-bold tracking-tight">Autonomous Yield Intelligence</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-accent" /> 
              Monitoring 12 cross-chain validator nodes and mining vectors.
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSync} disabled={isSyncing} variant="outline" className="border-border/50 bg-card gap-2 h-11 px-6 shadow-sm">
              <RefreshCcw className={cn("w-4 h-4", isSyncing && "animate-spin text-accent")} />
              Sync All Nodes
            </Button>
            <Button onClick={simulateReward} className="bg-primary hover:bg-primary/90 gap-2 font-bold h-11 px-6 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              Add Reward Vector
            </Button>
          </div>
        </header>

        {/* Global Performance Bento */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-card border-border/50 shadow-xl shadow-primary/5 hover:border-primary/30 transition-colors">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Zap className="w-3 h-3 text-accent" /> Real-Time APY (Global)
              </p>
              <h3 className="text-4xl font-headline font-bold mt-2 text-accent">14.2%</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-green-500 font-bold">
                <TrendingUp className="w-3 h-3" /> +1.2% Hourly Peak
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Verified Yield (USD)</p>
              <h3 className="text-3xl font-headline font-bold mt-2">${liveCounter.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-primary font-bold">
                <ShieldCheck className="w-3 h-3" /> 100% Audit Ready
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Active Sub-Processors</p>
              <h3 className="text-3xl font-headline font-bold mt-2">24/24</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-blue-500 font-bold">
                <BarChart3 className="w-3 h-3" /> Fully Operational
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Verification Latency</p>
              <h3 className="text-3xl font-headline font-bold mt-2">42ms</h3>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground font-bold">
                <Clock className="w-3 h-3" /> Sub-Second Sync
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Detailed Yield Chart */}
          <Card className="lg:col-span-8 bg-card border-border/50 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-6 mb-6">
              <div>
                <CardTitle className="font-headline text-xl">Profitability Forecast & Trends</CardTitle>
                <CardDescription>Multi-asset earnings distribution across all active blockchain interfaces.</CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-[10px] uppercase font-bold text-accent">BTC</Badge>
                <Badge variant="outline" className="text-[10px] uppercase font-bold text-primary">LTC</Badge>
              </div>
            </CardHeader>
            <CardContent className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={earningsData}>
                  <defs>
                    <linearGradient id="colorBTC" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorLTC" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="btc" stroke="hsl(var(--accent))" strokeWidth={3} fillOpacity={1} fill="url(#colorBTC)" />
                  <Area type="monotone" dataKey="ltc" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorLTC)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Verification Status List */}
          <Card className="lg:col-span-4 bg-card border-border/50 overflow-hidden flex flex-col">
            <CardHeader className="bg-muted/30 border-b border-border/50">
              <CardTitle className="font-headline text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" /> Verification Stack
              </CardTitle>
              <CardDescription>Live block confirmation monitoring.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 flex-1">
              <div className="divide-y divide-border/50">
                {networks.map((net) => (
                  <div key={net.symbol} className="p-4 hover:bg-muted/10 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-muted/50 border border-border/50 flex items-center justify-center font-bold text-lg">
                          {net.icon}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{net.name}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-medium">{net.symbol} Network</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={cn(
                        "text-[9px] uppercase font-bold",
                        net.status === 'Active' ? 'text-green-500 border-green-500/20 bg-green-500/5' : 'text-blue-500 border-blue-500/20 bg-blue-500/5'
                      )}>
                        {net.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Unverified Batch</span>
                      <span className="text-xs font-code font-bold text-accent">{net.rewards}</span>
                    </div>
                    <div className="relative h-1.5 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full transition-all duration-1000", net.progress === 100 ? "bg-green-500" : "bg-primary")}
                        style={{ width: `${net.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <div className="p-4 bg-accent/5 border-t border-border/50 mt-auto">
              <div className="flex gap-4">
                <div className="p-2 bg-accent/10 rounded-lg shrink-0">
                  <Cpu className="w-5 h-5 text-accent" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-accent uppercase tracking-tighter">AI Allocator Suggestion</p>
                  <p className="text-[10px] leading-relaxed text-muted-foreground">Kaspa validator efficiency is trending upwards. Consider shifting hashrate from DOGE to KAS vectors within 15 minutes.</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Real-Time Reward Audit Trail */}
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/20 pb-6">
             <div>
                <CardTitle className="font-headline text-xl">On-Chain Reward Audit Trail</CardTitle>
                <CardDescription>Permanent cryptographically-verifiable ledger of all earned assets.</CardDescription>
             </div>
             <Button variant="outline" className="text-xs gap-2">
               <ArrowDownToLine className="w-3 h-3" /> Export Audit Log
             </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/10">
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Verification ID (Hash)</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Origin Source</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Asset</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-right">Yield Amount</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-center">Protocol Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {dbRewards?.map((reward) => (
                    <tr key={reward.id} className="hover:bg-muted/10 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-code text-xs text-muted-foreground truncate max-w-[120px]">{reward.transactionHash}</span>
                          <Search className="w-3 h-3 opacity-0 group-hover:opacity-100 cursor-pointer text-primary transition-opacity" />
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-xs">{reward.source}</p>
                        <p className="text-[10px] text-muted-foreground font-code">BLK: {reward.blockHeight}</p>
                      </td>
                      <td className="p-4">
                        <Badge variant="secondary" className="rounded-sm uppercase text-[10px] font-bold px-2 py-0.5">{reward.asset}</Badge>
                      </td>
                      <td className="p-4 font-code text-right font-bold text-accent">
                        +{reward.amount} {reward.asset}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                           <CheckCircle2 className={cn("w-4 h-4", reward.status === 'verified' ? 'text-green-500' : 'text-yellow-500')} />
                           <span className={cn("text-[10px] font-bold uppercase tracking-tight", reward.status === 'verified' ? 'text-green-500' : 'text-yellow-500')}>
                             {reward.status}
                           </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!dbRewards || dbRewards.length === 0) && !rewardsLoading && (
                    <tr>
                      <td colSpan={5} className="p-20 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-4 opacity-30">
                          <BarChart3 className="w-12 h-12" />
                          <p className="text-sm font-bold uppercase tracking-widest">No verified rewards found in current epoch.</p>
                        </div>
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
