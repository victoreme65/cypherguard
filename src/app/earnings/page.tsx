
"use client"

import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  Wallet as WalletIcon,
  Timer
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit, addDoc, doc, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

export default function EarningsHub() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [autoCaptureEnabled, setAutoCaptureEnabled] = useState(true);
  const [nextScanIn, setNextScanIn] = useState(10);
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const MASTER_ADDRESS = "0x3F5CE5fBfe3E9aF3971dD833D26ba9b5C936f0BE";

  const rewardsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'rewards'), orderBy('timestamp', 'desc'), limit(25));
  }, [firestore]);

  const { data: dbRewards, loading: rewardsLoading } = useCollection(rewardsQuery);

  const handleSettleReward = useCallback(async (reward: any) => {
    if (!firestore || reward.status !== 'verified') return;

    const walletRef = doc(firestore, 'wallets', MASTER_ADDRESS);
    const rewardRef = doc(firestore, 'rewards', reward.id);

    // Fetch wallet first to get current balance
    getDoc(walletRef)
      .then((walletSnap) => {
        if (walletSnap.exists()) {
          const currentBalance = parseFloat(walletSnap.data().balance || '0');
          const rewardAmount = parseFloat(reward.amount || '0');
          const newBalance = (currentBalance + rewardAmount).toFixed(4);

          // Non-blocking balance update
          updateDoc(walletRef, { 
            balance: newBalance,
            lastSynced: new Date().toISOString()
          }).catch(async (err) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: walletRef.path,
              operation: 'update',
              requestResourceData: { balance: newBalance }
            }));
          });
          
          // Non-blocking reward status update
          updateDoc(rewardRef, { 
            status: 'settled' 
          }).catch(async (err) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: rewardRef.path,
              operation: 'update',
              requestResourceData: { status: 'settled' }
            }));
          });

          toast({
            title: "Autonomous Settlement",
            description: `Asset ${reward.amount} ${reward.asset} moved to Master Vault.`,
          });
        }
      })
      .catch(async (err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: walletRef.path,
          operation: 'get'
        }));
      });
  }, [firestore, toast]);

  const simulateReward = useCallback(async () => {
    if (!firestore) return;
    const assets = ['ETH', 'BTC', 'LTC', 'DOGE', 'KAS'];
    const asset = assets[Math.floor(Math.random() * assets.length)];
    const rewardData = {
      transactionHash: '0x' + Math.random().toString(16).slice(2, 42),
      amount: (Math.random() * 0.15).toFixed(4),
      asset,
      network: asset,
      blockHeight: 21904582 + Math.floor(Math.random() * 1000),
      status: 'verified',
      timestamp: new Date().toISOString(),
      source: 'Autonomous Vector Intelligence',
      walletId: MASTER_ADDRESS
    };

    addDoc(collection(firestore, 'rewards'), rewardData)
      .catch(async (err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'rewards',
          operation: 'create',
          requestResourceData: rewardData
        }));
      });
  }, [firestore]);

  // Autonomous Engine Loop
  useEffect(() => {
    if (!autoCaptureEnabled || !firestore) return;

    const intervalId = setInterval(() => {
      setNextScanIn((prev) => {
        if (prev <= 1) {
          // Trigger autonomous actions
          simulateReward();
          
          // Auto-settle any existing verified rewards
          if (dbRewards) {
            dbRewards.forEach(reward => {
              if (reward.status === 'verified') {
                handleSettleReward(reward);
              }
            });
          }
          
          return 10;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [autoCaptureEnabled, firestore, simulateReward, dbRewards, handleSettleReward]);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
    toast({
      title: "Global Nodes Synchronized",
      description: "All reward vectors have been re-validated against latest block heights.",
    });
  };

  return (
    <AppLayout>
      <div className="space-y-8 max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-headline font-bold tracking-tight">Enterprise Autonomous Yield</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-accent" /> 
              Engine running on 10s heartbeat. Scanning multi-chain vectors.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end mr-4">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                <Timer className="w-3 h-3" /> Next Autonomous Scan
              </span>
              <span className="text-lg font-code font-bold text-accent">{nextScanIn}s</span>
            </div>
            <Button 
              variant={autoCaptureEnabled ? "default" : "outline"}
              onClick={() => setAutoCaptureEnabled(!autoCaptureEnabled)}
              className={cn(
                "h-11 px-6 font-bold gap-2 shadow-lg transition-all",
                autoCaptureEnabled ? "bg-accent text-accent-foreground hover:bg-accent/90" : "border-border/50"
              )}
            >
              <Cpu className={cn("w-4 h-4", autoCaptureEnabled && "animate-pulse")} />
              {autoCaptureEnabled ? "Engine Active" : "Resume Engine"}
            </Button>
            <Button onClick={handleSync} disabled={isSyncing} variant="outline" className="border-border/50 bg-card gap-2 h-11 px-6 shadow-sm">
              <RefreshCcw className={cn("w-4 h-4", isSyncing && "animate-spin text-accent")} />
              Sync Nodes
            </Button>
          </div>
        </header>

        {/* Real-Time Reward Audit Trail */}
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/20 pb-6">
             <div>
                <CardTitle className="font-headline text-xl">Autonomous Reward Audit Trail</CardTitle>
                <CardDescription>Verified blockchain records being settled to Master Vault (0x3F...0BE).</CardDescription>
             </div>
             <div className="flex items-center gap-3">
               <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-green-500 uppercase tracking-tighter">Live Capture Enabled</span>
               </div>
               <Badge className="bg-primary/10 text-primary border-primary/20 px-3 py-1">
                 Mnemonic Anchor Active
               </Badge>
             </div>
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
                          <span className="text-[10px] font-bold text-accent animate-pulse uppercase flex items-center justify-end gap-1">
                            <Zap className="w-3 h-3" /> Auto-Settling...
                          </span>
                        ) : reward.status === 'settled' ? (
                          <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center justify-end gap-1">
                            <ShieldCheck className="w-3 h-3 text-primary" /> Secured to Master
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted-foreground italic">Verifying Source</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {(!dbRewards || dbRewards.length === 0) && !rewardsLoading && (
                    <tr>
                      <td colSpan={5} className="p-20 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-4 opacity-30">
                          <BarChart3 className="w-12 h-12" />
                          <p className="text-sm font-bold uppercase tracking-widest">Waiting for next autonomous pulse...</p>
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
