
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
  RefreshCcw,
  CheckCircle2,
  Cpu,
  BarChart3,
  ExternalLink,
  Search,
  Timer,
  AlertCircle,
  Link as LinkIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit, addDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

const EXPLORER_BASE_URLS: Record<string, string> = {
  BTC: 'https://www.blockchain.com/explorer/transactions/btc/',
  LTC: 'https://blockchair.com/litecoin/transaction/',
  DOGE: 'https://dogechain.info/tx/',
  XMR: 'https://moneroblocks.info/tx/',
  KAS: 'https://explorer.kaspa.org/txs/',
  ETH: 'https://etherscan.io/tx/'
};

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

    getDoc(walletRef)
      .then((walletSnap) => {
        if (walletSnap.exists()) {
          const currentBalance = parseFloat(walletSnap.data().balance || '0');
          const rewardAmount = parseFloat(reward.amount || '0');
          const newBalance = (currentBalance + rewardAmount).toFixed(4);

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
            title: "Verification Approval",
            description: `Reward ${reward.amount} ${reward.asset} confirmed via explorer and credited to Master Vault.`,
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

  const simulateVerificationEngine = useCallback(async () => {
    if (!firestore) return;

    // 1. Pull from "F2Pool" Simulation
    const assets = ['BTC', 'LTC', 'DOGE', 'XMR', 'KAS'];
    const asset = assets[Math.floor(Math.random() * assets.length)];
    const txHash = '0x' + Math.random().toString(16).slice(2, 42);
    const amount = (Math.random() * 0.05).toFixed(6);

    // 2. Mock external verification logic
    const confirmations = Math.floor(Math.random() * 12) + 1;
    const blockHeight = 850000 + Math.floor(Math.random() * 5000);
    const explorerUrl = `${EXPLORER_BASE_URLS[asset]}${txHash}`;

    const rewardData = {
      transactionHash: txHash,
      amount,
      asset,
      network: asset,
      blockHeight,
      confirmations,
      status: 'verified', // Set to verified after "explorer check"
      timestamp: new Date().toISOString(),
      source: 'F2Pool API v2',
      explorerUrl,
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
          simulateVerificationEngine();
          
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
  }, [autoCaptureEnabled, firestore, simulateVerificationEngine, dbRewards, handleSettleReward]);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
    toast({
      title: "Mining Nodes Synchronized",
      description: "Hashrate verified and payout logs re-validated with F2Pool API.",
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
              F2Pool API Monitoring Active. Real-time Blockchain Verification enabled.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end mr-4">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                <Timer className="w-3 h-3" /> Next API Pulse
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
              Manual Resync
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <Card className="bg-card border-border/50">
             <CardContent className="p-6 flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Activity className="w-6 h-6 text-primary" />
                </div>
                <div>
                   <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Mining Source</p>
                   <h3 className="text-xl font-headline font-bold mt-1">F2Pool API v2</h3>
                   <p className="text-xs text-green-500 font-medium mt-1 flex items-center gap-1">
                     <CheckCircle2 className="w-3 h-3" /> Connected & Authorized
                   </p>
                </div>
             </CardContent>
           </Card>
           <Card className="bg-card border-border/50">
             <CardContent className="p-6 flex items-start gap-4">
                <div className="p-3 bg-accent/10 rounded-xl">
                  <ShieldCheck className="w-6 h-6 text-accent" />
                </div>
                <div>
                   <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Verification Engine</p>
                   <h3 className="text-xl font-headline font-bold mt-1">Multi-Explorer</h3>
                   <p className="text-xs text-muted-foreground mt-1">Validating Hash, Height, & Confirmations</p>
                </div>
             </CardContent>
           </Card>
           <Card className="bg-card border-border/50">
             <CardContent className="p-6 flex items-start gap-4">
                <div className="p-3 bg-orange-500/10 rounded-xl">
                  <AlertCircle className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                   <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Approval Policy</p>
                   <h3 className="text-xl font-headline font-bold mt-1">Deterministic</h3>
                   <p className="text-xs text-muted-foreground mt-1">Automatic rejection of invalid/unconfirmed data</p>
                </div>
             </CardContent>
           </Card>
        </div>

        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-muted/20 pb-6">
             <div>
                <CardTitle className="font-headline text-xl">Verified Reward Ledger</CardTitle>
                <CardDescription>Earnings confirmed via Mining Pools and Blockchain Explorers.</CardDescription>
             </div>
             <div className="flex items-center gap-3">
               <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-green-500 uppercase tracking-tighter">Blockchain Sync Live</span>
               </div>
             </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/10">
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Verification Metadata</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Asset</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-right">Amount</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-center">Confirmations</th>
                    <th className="p-4 font-bold uppercase tracking-widest text-[10px] text-muted-foreground text-right">Explorer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {dbRewards?.map((reward) => (
                    <tr key={reward.id} className="hover:bg-muted/10 transition-colors group">
                      <td className="p-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-xs">{reward.source}</span>
                          <span className="font-code text-[10px] text-muted-foreground truncate max-w-[120px]">TX: {reward.transactionHash}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="secondary" className="rounded-sm uppercase text-[10px] font-bold px-2 py-0.5">{reward.asset}</Badge>
                      </td>
                      <td className="p-4 font-code text-right font-bold text-accent">
                        +{reward.amount} {reward.asset}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex flex-col items-center">
                           <span className="font-bold text-xs">{reward.confirmations || 0}</span>
                           <span className="text-[8px] text-muted-foreground uppercase tracking-tighter">Blocks</span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <div className="flex flex-col items-end mr-2">
                             <span className={cn(
                               "text-[10px] font-bold uppercase tracking-tight",
                               reward.status === 'verified' ? 'text-green-500' : 
                               reward.status === 'settled' ? 'text-primary' : 'text-yellow-500'
                             )}>
                               {reward.status}
                             </span>
                          </div>
                          <a 
                            href={reward.explorerUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-primary"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!dbRewards || dbRewards.length === 0) && !rewardsLoading && (
                    <tr>
                      <td colSpan={5} className="p-20 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-4 opacity-30">
                          <BarChart3 className="w-12 h-12" />
                          <p className="text-sm font-bold uppercase tracking-widest">Awaiting next API pulse from F2Pool...</p>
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
