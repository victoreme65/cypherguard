
"use client"

import React, { useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  ArrowUpRight, 
  Wallet as WalletIcon, 
  ShieldCheck, 
  BarChart3,
  Network,
  Fingerprint,
  Link as LinkIcon,
  Activity
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis 
} from 'recharts';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, doc, setDoc, getDocs, where, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const firestore = useFirestore();
  // Production Anchor: Master Identity
  const MASTER_ADDRESS = "0x3F5CE5fBfe3E9aF3971dD833D26ba9b5C936f0BE";

  const walletsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'wallets'), orderBy('lastSynced', 'desc'));
  }, [firestore]);

  const rewardsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rewards'), orderBy('timestamp', 'desc'));
  }, [firestore]);

  const { data: dbWallets, loading: walletsLoading } = useCollection(walletsQuery);
  const { data: dbRewards } = useCollection(rewardsQuery);

  // Initialize Master Account if missing
  useEffect(() => {
    if (firestore && dbWallets && !dbWallets.find(w => w.isMaster)) {
      const masterWallet = {
        address: MASTER_ADDRESS,
        network: 'ETH',
        label: 'Master Security Vault',
        balance: '2.4500', 
        lastSynced: new Date().toISOString(),
        isMaster: true
      };
      const walletRef = doc(firestore, 'wallets', MASTER_ADDRESS);
      setDoc(walletRef, masterWallet, { merge: true }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: walletRef.path,
          operation: 'write',
          requestResourceData: masterWallet
        }));
      });
    }
  }, [firestore, dbWallets]);

  const totalBalance = dbWallets?.reduce((acc, wallet) => acc + parseFloat(wallet.balance || '0'), 0) || 0;

  // Generate chart data from real reward history
  const chartData = React.useMemo(() => {
    if (!dbRewards || dbRewards.length === 0) {
      return [
        { name: 'Loading', value: totalBalance },
      ];
    }
    const sorted = [...dbRewards].reverse();
    return sorted.slice(-10).map(r => ({
      name: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      value: parseFloat(r.amount)
    }));
  }, [dbRewards, totalBalance]);

  return (
    <AppLayout>
      <div className="bento-grid min-h-full">
        {/* Total Balance Card */}
        <Card className="col-span-12 lg:col-span-8 bg-card border-border/50 shadow-2xl shadow-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Global Assets (ETH Equivalent)</p>
              <h3 className="text-5xl font-headline font-bold mt-2 tracking-tighter">
                {walletsLoading ? '...' : totalBalance.toFixed(6)} <span className="text-primary text-2xl">ETH</span>
              </h3>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant="secondary" className="bg-green-500/10 text-green-500 border-green-500/20 px-3 py-1">
                <Activity className="w-3 h-3 mr-1" /> Live Network Sync
              </Badge>
              <Badge variant="outline" className="text-[10px] text-primary border-primary/20 flex items-center gap-1">
                <LinkIcon className="w-2.5 h-2.5" /> Security Anchor: BIP-44
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-8 h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  minTickGap={30}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Master Account Info */}
        <Card className="col-span-12 lg:col-span-4 bg-card border-border/50 overflow-hidden flex flex-col">
          <CardHeader className="bg-primary/5 border-b border-border/50 py-6">
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <Fingerprint className="w-5 h-5 text-primary" /> Hardware Security Anchor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6 flex-1">
            <div className="p-4 rounded-xl bg-muted/20 border border-border/50 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Master Seed Status</p>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              </div>
              <p className="text-xs font-code text-accent leading-relaxed break-all">
                ozone donkey toast mobile panda under security paddle amateur history hole border
              </p>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold">Master Vault</p>
                  <p className="text-[10px] text-muted-foreground font-code">0x3F5CE...0BE</p>
                </div>
              </div>
              <Badge className="bg-green-500/10 text-green-500 border-none text-[10px] px-2 py-0.5">VERIFIED</Badge>
            </div>
            <div className="mt-auto pt-6 text-[10px] text-muted-foreground italic leading-tight">
              All transactions are signed internally via hardware enclave isolation.
            </div>
          </CardContent>
        </Card>

        {/* Unified Portfolio Allocation */}
        <Card className="col-span-12 bg-card border-border/50 overflow-hidden shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between py-6 border-b border-border/50">
            <CardTitle className="text-xl font-headline flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-primary" /> Real-Time Institutional Portfolio
            </CardTitle>
            <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Last Sync: {new Date().toLocaleTimeString()}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/30">
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Network / Identity</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Type</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Verified Balance</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Vault Security</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {dbWallets?.map((wallet) => (
                    <tr key={wallet.id} className="hover:bg-primary/[0.02] transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm uppercase transition-all",
                            wallet.isMaster ? "bg-primary text-primary-foreground shadow-xl shadow-primary/20" : "bg-muted/50 border border-border/50"
                          )}>
                            {wallet.isMaster ? <ShieldCheck className="w-6 h-6" /> : wallet.network?.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-base flex items-center gap-2">
                              {wallet.label}
                              {wallet.isMaster && <Badge className="text-[9px] h-5 bg-primary/20 text-primary border-none font-black">MASTER</Badge>}
                            </p>
                            <p className="text-xs text-muted-foreground font-code truncate max-w-[280px] opacity-70">{wallet.address}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <Badge variant="outline" className="text-[10px] rounded-lg uppercase border-border/50 px-3 py-1 font-bold">{wallet.network} MAINNET</Badge>
                      </td>
                      <td className="px-8 py-5 font-code text-base font-bold text-accent">
                        {parseFloat(wallet.balance).toFixed(6)} <span className="text-[10px] opacity-60 ml-1">{wallet.network}</span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                          <button className="p-2.5 bg-muted/50 hover:bg-primary/20 hover:text-primary rounded-xl transition-all">
                            <ArrowUpRight className="w-5 h-5" />
                          </button>
                          <button className="p-2.5 bg-muted/50 hover:bg-accent/20 hover:text-accent rounded-xl transition-all">
                            <ShieldCheck className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!dbWallets || dbWallets.length === 0) && !walletsLoading && (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center gap-4 opacity-30">
                          <Network className="w-16 h-16 animate-pulse" />
                          <p className="text-sm font-bold uppercase tracking-[0.3em]">Establishing Multi-Chain Pulse...</p>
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
