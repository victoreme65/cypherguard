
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
  Link as LinkIcon
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis 
} from 'recharts';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, doc, setDoc, getDocs, where } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';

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
  const MASTER_MNEMONIC = "ozone donkey toast mobile panda under security paddle amateur history hole border";
  // Simulated Master Address for the provided mnemonic
  const MASTER_ADDRESS = "0x3F5CE5fBfe3E9aF3971dD833D26ba9b5C936f0BE";

  const walletsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'wallets'));
  }, [firestore]);

  const { data: dbWallets, loading: walletsLoading } = useCollection(walletsQuery);

  // Initialize Master Account if missing
  useEffect(() => {
    if (firestore && dbWallets && !dbWallets.find(w => w.isMaster)) {
      const masterWallet = {
        address: MASTER_ADDRESS,
        network: 'ETH',
        label: 'Master Security Vault',
        balance: '2.4500', // Initial balance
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

  return (
    <AppLayout>
      <div className="bento-grid min-h-full">
        {/* Total Balance Card */}
        <Card className="col-span-12 lg:col-span-8 bg-card border-border/50 snap-transition">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Global Assets (ETH Equivalent)</p>
              <h3 className="text-4xl font-headline font-bold mt-1">
                {walletsLoading ? '...' : totalBalance.toFixed(4)} ETH
              </h3>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20 px-3 py-1">
                <TrendingUp className="w-3 h-3 mr-1" /> Multi-Chain Sync Active
              </Badge>
              <Badge variant="outline" className="text-[10px] text-primary border-primary/20 flex items-center gap-1">
                <LinkIcon className="w-2.5 h-2.5" /> Mnemonic Linked
              </Badge>
            </div>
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

        {/* Master Account Info */}
        <Card className="col-span-12 lg:col-span-4 bg-card border-border/50 overflow-hidden">
          <CardHeader className="bg-primary/5 border-b border-border/50">
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <Fingerprint className="w-5 h-5 text-primary" /> Security Anchor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="p-3 rounded-lg bg-muted/30 border border-border/50 space-y-2">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">Linked Mnemonic Status</p>
              <p className="text-xs font-code text-accent truncate">Active: ozone donkey toast... border</p>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-bold">Master Vault</p>
                  <p className="text-[10px] text-muted-foreground font-code">0x3F...0BE</p>
                </div>
              </div>
              <Badge className="bg-green-500/10 text-green-500 border-none text-[10px]">Verified</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Asset List */}
        <Card className="col-span-12 bg-card border-border/50 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" /> Unified Portfolio Allocation
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/50 border-y border-border/50">
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Account / Address</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Layer</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Balance</th>
                    <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Protection</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {dbWallets?.map((wallet) => (
                    <tr key={wallet.id} className="hover:bg-muted/20 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs uppercase",
                            wallet.isMaster ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "bg-secondary"
                          )}>
                            {wallet.isMaster ? <ShieldCheck className="w-5 h-5" /> : wallet.network?.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-sm flex items-center gap-2">
                              {wallet.label || 'Unnamed Wallet'}
                              {wallet.isMaster && <Badge className="text-[8px] h-4 bg-primary/20 text-primary border-none">Master</Badge>}
                            </p>
                            <p className="text-xs text-muted-foreground font-code truncate max-w-[200px]">{wallet.address}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-[10px] rounded-sm uppercase border-border/50">{wallet.network}</Badge>
                      </td>
                      <td className="px-6 py-4 font-code text-sm font-bold text-accent">
                        {parseFloat(wallet.balance).toFixed(4)} {wallet.network}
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
                        Initializing autonomous network nodes...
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
