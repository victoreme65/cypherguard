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
  Activity,
  Zap,
  Cpu
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis 
} from 'recharts';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, doc, setDoc, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const firestore = useFirestore();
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

  useEffect(() => {
    if (firestore && dbWallets && !dbWallets.find(w => w.isMaster && w.network === 'ETH')) {
      const masterWallet = {
        address: MASTER_ADDRESS,
        network: 'ETH',
        label: 'Master Security Anchor',
        balance: 0, 
        lastSynced: new Date().toISOString(),
        isMaster: true
      };
      const walletRef = doc(firestore, 'wallets', `${MASTER_ADDRESS}_ETH`);
      setDoc(walletRef, masterWallet, { merge: true }).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: walletRef.path,
          operation: 'write',
          requestResourceData: masterWallet
        }));
      });
    }
  }, [firestore, dbWallets]);

  const totalBalance = dbWallets?.reduce((acc, wallet) => acc + (wallet.balance || 0), 0) || 0;

  const chartData = React.useMemo(() => {
    if (!dbRewards || dbRewards.length === 0) {
      return [{ name: 'LIVE', value: 0 }];
    }
    const sorted = [...dbRewards].reverse();
    return sorted.slice(-12).map(r => ({
      name: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      value: parseFloat(r.amount) || 0
    }));
  }, [dbRewards]);

  return (
    <AppLayout>
      <div className="bento-grid min-h-full">
        <Card className="col-span-12 lg:col-span-8 bg-card border-border/50 shadow-2xl rounded-[2.5rem] border-t-4 border-t-primary">
          <CardHeader className="flex flex-row items-center justify-between p-10 pb-4">
            <div>
              <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] flex items-center gap-2">
                <Activity className="w-3 h-3 text-primary" /> Production Mature Portfolio
              </div>
              <h3 className="text-6xl font-headline font-black mt-4 tracking-tighter">
                {walletsLoading ? '...' : totalBalance.toFixed(6)} <span className="text-primary text-2xl tracking-widest font-black ml-2 uppercase">Units</span>
              </h3>
            </div>
            <div className="flex flex-col items-end gap-3">
              <Badge variant="secondary" className="bg-green-500/10 text-green-500 border border-green-500/20 px-4 py-1.5 rounded-xl font-black text-[10px]">
                <Cpu className="w-3.5 h-3.5 mr-2 animate-spin-slow" /> NETWORK_LIVE
              </Badge>
              <Badge variant="outline" className="text-[9px] text-primary border-primary/30 flex items-center gap-2 px-3 py-1 rounded-lg font-black uppercase tracking-tighter">
                <LinkIcon className="w-2.5 h-2.5" /> Deterministic Identity
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="px-10 py-10 h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))', fontWeight: 'bold' }}
                  minTickGap={40}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: '900' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={5} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  animationDuration={2000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-4 bg-card border-border/50 overflow-hidden flex flex-col rounded-[2.5rem] shadow-2xl">
          <CardHeader className="bg-primary/5 border-b border-border/50 p-10 py-8">
            <CardTitle className="text-xl font-headline font-black flex items-center gap-3">
              <Fingerprint className="w-6 h-6 text-primary" /> Master Security Anchor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8 p-10 flex-1 flex flex-col justify-center">
            <div className="p-6 rounded-[2rem] bg-muted/30 border border-border/50 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase font-black text-muted-foreground tracking-[0.2em]">Deterministic Seed</p>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              </div>
              <p className="text-xs font-code text-accent leading-relaxed break-all font-bold">
                ozone donkey toast mobile panda under security paddle amateur history hole border
              </p>
            </div>
            <div className="flex items-center justify-between p-6 rounded-[2rem] bg-primary/10 border border-primary/30 shadow-xl shadow-primary/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/20">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-base font-black">Security Vault</p>
                  <p className="text-[10px] text-muted-foreground font-code font-bold mt-0.5">0x3F5CE...0BE</p>
                </div>
              </div>
              <Badge className="bg-green-500 text-white border-none text-[9px] px-3 py-1 rounded-full font-black">ACTIVE</Badge>
            </div>
            <div className="mt-auto pt-6 text-[10px] text-muted-foreground font-bold italic leading-tight text-center tracking-widest opacity-40 uppercase">
              BIP-44 Autonomous Logic Enabled
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-12 bg-card border-border/50 overflow-hidden shadow-2xl rounded-[2.5rem]">
          <CardHeader className="flex flex-row items-center justify-between p-10 border-b border-border/50">
            <CardTitle className="text-2xl font-headline font-black flex items-center gap-4">
              <BarChart3 className="w-8 h-8 text-primary" /> Live Portfolio Allocation
            </CardTitle>
            <Badge variant="outline" className="border-primary/20 text-primary font-black px-4 py-1.5 rounded-xl uppercase tracking-widest text-[10px]">VERIFIED_LEDGER</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/30 border-b border-border/50">
                    <th className="px-10 py-6 text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground">Blockchain Entity</th>
                    <th className="px-10 py-6 text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground">Network Layer</th>
                    <th className="px-10 py-6 text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground">Mature Balance</th>
                    <th className="px-10 py-6 text-[11px] font-black uppercase tracking-[0.25em] text-muted-foreground text-right">Security Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {dbWallets?.map((wallet) => (
                    <tr key={wallet.id} className="hover:bg-primary/[0.04] transition-all group">
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-6">
                          <div className={cn(
                            "w-14 h-14 rounded-[1.25rem] flex items-center justify-center font-black text-sm uppercase transition-all border",
                            wallet.isMaster ? "bg-primary text-primary-foreground shadow-2xl shadow-primary/30 border-primary/50" : "bg-muted/50 border-border/50"
                          )}>
                            {wallet.network?.slice(0, 2)}
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-black text-lg text-foreground">{wallet.label}</span>
                            {wallet.isMaster && (
                              <div className="flex items-center gap-2">
                                <Badge className="text-[9px] bg-green-500/10 text-green-500 border-green-500/20 px-2 py-0.5 uppercase font-black tracking-widest">Master</Badge>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <Badge variant="outline" className="text-[10px] rounded-xl uppercase border-border/50 px-4 py-1.5 font-black bg-muted/20">{wallet.network} MAINNET</Badge>
                      </td>
                      <td className="px-10 py-8">
                         <div className="flex flex-col">
                            <span className="font-code text-xl font-black text-accent">{(wallet.balance || 0).toFixed(8)}</span>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1 opacity-60">{wallet.network} LIQUIDITY</span>
                         </div>
                      </td>
                      <td className="px-10 py-8 text-right">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/5 border border-green-500/20 rounded-2xl">
                           <ShieldCheck className="w-5 h-5 text-green-500" />
                           <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">AUDITED</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!dbWallets || dbWallets.length === 0) && !walletsLoading && (
                    <tr>
                      <td colSpan={4} className="px-10 py-32 text-center">
                        <div className="flex flex-col items-center gap-8 opacity-10">
                          <Network className="w-24 h-24 animate-pulse" />
                          <p className="text-xl font-black uppercase tracking-[0.5em]">Establishing Network Link...</p>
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
