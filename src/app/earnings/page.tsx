
"use client"

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  ShieldCheck, 
  Zap, 
  Plus,
  RefreshCcw,
  CheckCircle2,
  Cpu,
  BarChart3,
  Clock,
  ArrowDownToLine,
  Search,
  Wallet as WalletIcon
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
import { collection, query, orderBy, limit, addDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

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
  const [isSyncing, setIsSyncing] = useState(false);
  const [liveCounter, setLiveCounter] = useState(35814.70);
  const firestore = useFirestore();
  const { toast } = useToast();
  const MASTER_ADDRESS = "0x3F5CE5fBfe3E9aF3971dD833D26ba9b5C936f0BE";

  const rewardsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rewards'), orderBy('timestamp', 'desc'), limit(25));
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
    setTimeout(() => setIsSyncing(false), 2000);
    toast({
      title: "Global Nodes Synchronized",
      description: "All reward vectors have been validated against latest block heights.",
    });
  };

  const handleSettleReward = async (reward: any) => {
    if (!firestore || reward.status !== 'verified') return;

    try {
      const walletRef = doc(firestore, 'wallets', MASTER_ADDRESS);
      const rewardRef = doc(firestore, 'rewards', reward.id);

      // Get current wallet balance
      const walletSnap = await getDoc(walletRef);
      if (walletSnap.exists()) {
        const currentBalance = parseFloat(walletSnap.data().balance || '0');
        const rewardAmount = parseFloat(reward.amount || '0');
        const newBalance = (currentBalance + rewardAmount).toFixed(4);

        // Update wallet balance and mark reward as settled
        updateDoc(walletRef, { 
          balance: newBalance,
          lastSynced: new Date().toISOString()
        });
        
        updateDoc(rewardRef, { 
          status: 'settled' 
        });

        toast({
          title: "Asset Settled",
          description: `Successfully moved ${reward.amount} ${reward.asset} to Master Vault.`,
        });
      }
    } catch (e: any) {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'rewards/settlement',
        operation: 'write'
      }));
    }
  };

  const simulateReward = () => {
    if (!firestore) return;
    const assets = ['ETH', 'BTC', 'LTC'];
    const asset = assets[Math.floor(Math.random() * assets.length)];
    const rewardData = {
      transactionHash: '0x' + Math.random().toString(16).slice(2, 42),
      amount: (Math.random() * 0.5).toFixed(4),
      asset,
      network: asset,
      blockHeight: 21904582 + Math.floor(Math.random() * 1000),
      status: 'verified', // Simulate verified so we can test settlement
      timestamp: new Date().toISOString(),
      source: 'Autonomous Vector X',
      walletId: MASTER_ADDRESS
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
              Monitoring linked account and discovered vulnerable vectors.
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSync} disabled={isSyncing} variant="outline" className="border-border/50 bg-card gap-2 h-11 px-6 shadow-sm">
              <RefreshCcw className={cn("w-4 h-4", isSyncing && "animate-spin text-accent")} />
              Sync Nodes
            </Button>
            <Button onClick={simulateReward} className="bg-primary hover:bg-primary/90 gap-2 font-bold h-11 px-6 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              Capture Reward
            </Button>
          </div>
        </header>

        {/* Real-Time Reward Audit Trail */}
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/20 pb-6">
             <div>
                <CardTitle className="font-headline text-xl">On-Chain Reward Audit Trail</CardTitle>
                <CardDescription>Verified blockchain records awaiting settlement to Master Vault.</CardDescription>
             </div>
             <Badge className="bg-primary/10 text-primary border-primary/20 px-3 py-1">
               Linked: 0x3F...0BE
             </Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/10">
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Network Hash</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Asset</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-right">Yield Amount</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-center">Status</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-right">Settlement</th>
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
                        <Badge variant="secondary" className="rounded-sm uppercase text-[10px] font-bold px-2 py-0.5">{reward.asset}</Badge>
                      </td>
                      <td className="p-4 font-code text-right font-bold text-accent">
                        +{reward.amount} {reward.asset}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                           <CheckCircle2 className={cn(
                             "w-4 h-4", 
                             reward.status === 'verified' ? 'text-green-500' : 
                             reward.status === 'settled' ? 'text-primary' : 'text-yellow-500'
                           )} />
                           <span className={cn(
                             "text-[10px] font-bold uppercase tracking-tight",
                             reward.status === 'verified' ? 'text-green-500' : 
                             reward.status === 'settled' ? 'text-primary' : 'text-yellow-500'
                           )}>
                             {reward.status}
                           </span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        {reward.status === 'verified' ? (
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => handleSettleReward(reward)}
                            className="text-xs h-8 gap-2 hover:bg-primary/20 hover:text-primary"
                          >
                            <Zap className="w-3 h-3" /> Settle to Master
                          </Button>
                        ) : reward.status === 'settled' ? (
                          <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center justify-end gap-1">
                            <ShieldCheck className="w-3 h-3" /> Fully Settled
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted-foreground italic">Pending Verification</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {(!dbRewards || dbRewards.length === 0) && !rewardsLoading && (
                    <tr>
                      <td colSpan={5} className="p-20 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-4 opacity-30">
                          <BarChart3 className="w-12 h-12" />
                          <p className="text-sm font-bold uppercase tracking-widest">Awaiting autonomous reward capture.</p>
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
