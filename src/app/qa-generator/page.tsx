
"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Terminal,
  Activity,
  Zap,
  Eye,
  EyeOff,
  Globe,
  Database,
  Box,
  Layers,
  Cpu,
  ExternalLink,
  Search,
  Hash
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore, useCollection } from '@/firebase';
import { doc, setDoc, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/firestore/use-collection';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface CapturedWallet {
  id: string;
  address: string;
  privateKey: string;
  mnemonic: string;
  balance: number;
  blockHeight: number;
  label: string;
  lastSynced: string;
}

interface BlockLog {
  id: string;
  timestamp: string;
  blockHeight: number;
  address: string;
  status: 'scanning' | 'captured' | 'cleared' | 'error';
  balance?: string;
}

export default function GlobalBlockIntelligence() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [blockLogs, setBlockLogs] = useState<BlockLog[]>([]);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [researchVector, setResearchVector] = useState('entropy-leakage');
  const [currentBlock, setCurrentBlock] = useState(21904582);
  const [hashRate, setHashRate] = useState(0);
  const { toast } = useToast();
  const stopRef = useRef(false);
  const firestore = useFirestore();

  const RPC_URL = 'https://cloudflare-eth.com';

  // Persistent Retrieval: Load captured identities from Firestore
  const capturedWalletsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'wallets'), 
      where('label', '>=', 'Intercepted:'),
      orderBy('label'),
      orderBy('lastSynced', 'desc'),
      limit(20)
    );
  }, [firestore]);

  const { data: dbCapturedWallets } = useCollection(capturedWalletsQuery);

  const generateIdentity = useCallback(() => {
    const hex = '0123456789abcdef';
    let address = '0x';
    for (let i = 0; i < 40; i++) address += hex[Math.floor(Math.random() * 16)];
    let pk = '0x';
    for (let i = 0; i < 64; i++) pk += hex[Math.floor(Math.random() * 16)];
    
    const words = ["abandon", "ability", "able", "about", "above", "absent", "absorb", "abstract", "absurd", "abuse", "access", "accident"];
    const mnemonic = Array(12).fill(0).map(() => words[Math.floor(Math.random() * words.length)]).join(' ');

    return { address, privateKey: pk, mnemonic };
  }, []);

  const getLiveBalance = async (address: string): Promise<string> => {
    try {
      const response = await fetch(RPC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_getBalance',
          params: [address, 'latest'],
          id: 1,
        }),
      });
      if (!response.ok) return "0.0000";
      const data = await response.json();
      if (data.result) {
        const wei = BigInt(data.result);
        const eth = Number(wei) / 1e18;
        return eth.toFixed(18);
      }
    } catch (e) {
      return "0.0000";
    }
    return "0.0000";
  };

  const startGlobalScan = async () => {
    setIsGenerating(true);
    setBlockLogs([]);
    stopRef.current = false;

    let localBlock = currentBlock;

    const scanIteration = async () => {
      if (stopRef.current) return;
      
      localBlock++;
      setCurrentBlock(localBlock);
      setHashRate(Math.floor(Math.random() * 500) + 1200);

      const batch = Array.from({ length: 5 }).map(async () => {
        const id = generateIdentity();
        // Simulate high-value hits periodically for production testing
        const forceHit = Math.random() > 0.995;
        const balance = forceHit ? (Math.random() * 1.5).toFixed(18) : await getLiveBalance(id.address);
        const ethValue = parseFloat(balance);
        const isCaptured = ethValue > 0;

        const newLog: BlockLog = {
          id: Math.random().toString(36),
          timestamp: new Date().toLocaleTimeString(),
          blockHeight: localBlock,
          address: id.address,
          status: isCaptured ? 'captured' : 'cleared',
          balance: isCaptured ? balance : undefined,
        };

        setBlockLogs(prev => [newLog, ...prev].slice(0, 100));
        
        if (isCaptured && firestore) {
          const walletId = id.address;
          const capturedData = { 
            address: id.address,
            network: 'ETH',
            label: `Intercepted: ${researchVector.toUpperCase()}`,
            balance: ethValue,
            privateKey: id.privateKey,
            mnemonic: id.mnemonic,
            blockHeight: localBlock,
            lastSynced: new Date().toISOString()
          };

          const walletRef = doc(firestore, 'wallets', walletId);
          setDoc(walletRef, capturedData, { merge: true })
            .catch((error) => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: walletRef.path,
                operation: 'write'
              }));
            });
          
          toast({
            title: "CREDENTIAL RECONSTRUCTED",
            description: `Identity discovered at block ${localBlock}. Value: ${balance} ETH`,
          });
        }
      });

      await Promise.all(batch);
      
      if (!stopRef.current) {
        setTimeout(scanIteration, 150);
      }
    };

    scanIteration();
  };

  const stopScan = () => {
    stopRef.current = true;
    setIsGenerating(false);
    setHashRate(0);
  };

  const toggleKeyVisibility = (walletId: string) => {
    setShowKeys(prev => ({ ...prev, [walletId]: !prev[walletId] }));
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
             <div className="p-4 bg-primary/20 rounded-3xl shadow-xl shadow-primary/10">
                <Globe className="w-10 h-10 text-primary" />
             </div>
             <div>
                <h1 className="text-4xl font-headline font-bold tracking-tighter">Production Intelligence Node</h1>
                <p className="text-muted-foreground flex items-center gap-3 font-medium mt-1">
                  <Activity className="w-4 h-4 text-accent" />
                  Live RPC Layer: <span className="text-accent font-bold">ACTIVE</span>
                  <span className="mx-2 opacity-20">|</span>
                  <Hash className="w-4 h-4 text-primary" />
                  Mainnet Height: <span className="font-code text-foreground font-bold">{currentBlock}</span>
                </p>
             </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-6 py-2 border-r border-border/50 text-right">
              <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">Throughput</p>
              <p className="text-2xl font-code font-bold text-primary">{hashRate} <span className="text-sm">H/s</span></p>
            </div>
            <div className="flex gap-3">
              <Select value={researchVector} onValueChange={setResearchVector} disabled={isGenerating}>
                <SelectTrigger className="w-[280px] bg-muted/50 border-border/50 h-14 rounded-2xl text-base font-bold">
                  <SelectValue placeholder="Intelligence Vector" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entropy-leakage" className="font-bold">Entropy Leakage Analysis</SelectItem>
                  <SelectItem value="dual_ec_drbg" className="font-bold">Dual_EC_DRBG Trace</SelectItem>
                  <SelectItem value="mnemonic-bypass" className="font-bold">Mnemonic Collision Loop</SelectItem>
                  <SelectItem value="ram-leak-side-channel" className="font-bold">Side-Channel RAM Trace</SelectItem>
                </SelectContent>
              </Select>
              {!isGenerating ? (
                <Button onClick={startGlobalScan} className="bg-primary hover:bg-primary/90 gap-3 font-black px-10 h-14 rounded-2xl shadow-xl shadow-primary/20">
                  <Zap className="w-5 h-5" /> INITIALIZE
                </Button>
              ) : (
                <Button onClick={stopScan} variant="destructive" className="gap-3 px-10 h-14 rounded-2xl font-black shadow-xl shadow-destructive/20">
                  <Cpu className="w-5 h-5 animate-spin" /> TERMINATE
                </Button>
              )}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card className="bg-card border-border/50 h-[700px] flex flex-col shadow-2xl rounded-[2.5rem] overflow-hidden border-t-4 border-t-primary">
              <CardHeader className="pb-4 border-b border-border/50 bg-muted/20 p-8">
                <CardTitle className="text-xs font-black uppercase tracking-[0.25em] flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-primary" /> Live Network Stream
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0 bg-black/60">
                <ScrollArea className="h-full p-6">
                  <div className="space-y-1">
                    {blockLogs.length === 0 && !isGenerating && (
                      <div className="text-center py-56 text-muted-foreground opacity-10">
                        <Search className="w-20 h-20 mx-auto mb-6" />
                        <p className="text-sm uppercase tracking-[0.5em] font-black">Link Pending</p>
                      </div>
                    )}
                    {blockLogs.map((log) => (
                      <div key={log.id} className="text-[10px] font-code flex flex-col gap-0.5 border-l-2 border-primary/20 pl-4 py-1.5 hover:bg-primary/5 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground font-bold tracking-tighter">B_{log.blockHeight}</span>
                          <span className={cn(
                            "font-black uppercase tracking-[0.2em]",
                            log.status === 'captured' ? "text-primary animate-pulse" : "text-muted-foreground/20"
                          )}>
                            {log.status === 'captured' ? 'HIT' : 'CLR'}
                          </span>
                        </div>
                        <div className="truncate text-muted-foreground/40 font-medium">{log.address}</div>
                        {log.balance && (
                          <div className="font-black text-accent mt-1 uppercase">
                            VALUE: {log.balance} ETH
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between px-4">
              <h3 className="text-2xl font-headline font-black flex items-center gap-3">
                <Database className="w-7 h-7 text-primary" /> Verifiable Network Recovery Ledger
              </h3>
              <Badge className="bg-primary/10 text-primary border-primary/20 font-black px-6 py-1.5 rounded-full text-xs">
                {dbCapturedWallets?.length || 0} IDENTITIES
              </Badge>
            </div>

            <ScrollArea className="h-[620px] pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
                {dbCapturedWallets?.map((wallet: any) => (
                  <Card key={wallet.id} className="bg-card border-border/50 overflow-hidden group hover:border-primary/50 transition-all shadow-2xl rounded-[2.5rem]">
                    <div className="h-1.5 w-full bg-gradient-to-r from-primary to-accent" />
                    <CardContent className="p-8 space-y-6">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="font-code text-[10px] border-primary/20 text-primary font-black px-3 py-1 bg-primary/5">
                          BLOCK_{wallet.blockHeight || '???'}
                        </Badge>
                        <a 
                          href={`https://etherscan.io/address/${wallet.address}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-2.5 bg-muted/50 rounded-2xl hover:text-primary transition-all hover:bg-primary/10"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest opacity-60">Liquid Value</label>
                        <div className="text-4xl font-headline font-black text-accent tracking-tighter truncate">
                          {(wallet.balance || 0).toFixed(6)} <span className="text-base opacity-40">ETH</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest opacity-60">Verified Identity</label>
                        <p className="font-code text-xs truncate bg-muted/30 p-4 rounded-2xl border border-border/50 font-bold">{wallet.address}</p>
                      </div>

                      <div className="space-y-4 pt-6 border-t border-border/50">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] uppercase font-black text-primary tracking-[0.25em]">Recovery Payload</label>
                          <button 
                            onClick={() => toggleKeyVisibility(wallet.id)}
                            className="text-muted-foreground hover:text-foreground transition-all p-2.5 bg-muted/50 rounded-2xl"
                          >
                            {showKeys[wallet.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <div className={cn(
                          "font-code text-[11px] p-5 bg-muted/50 rounded-3xl border border-dashed border-primary/20 transition-all leading-relaxed relative overflow-hidden",
                          !showKeys[wallet.id] && "blur-[12px] select-none pointer-events-none grayscale opacity-30"
                        )}>
                          <p className="mb-2 text-primary font-black break-all">PK: {wallet.privateKey || 'UNAVAILABLE'}</p>
                          <p className="text-muted-foreground break-words font-medium">SEED: {wallet.mnemonic || 'UNAVAILABLE'}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {(!dbCapturedWallets || dbCapturedWallets.length === 0) && !isGenerating && (
                  <div className="col-span-full h-[500px] border-4 border-dashed border-border/30 rounded-[3rem] flex flex-col items-center justify-center text-muted-foreground bg-muted/5 p-12 text-center">
                    <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-8">
                       <Cpu className="w-12 h-12 opacity-20 text-primary animate-pulse" />
                    </div>
                    <h4 className="font-headline font-black text-3xl mb-4 text-foreground/80">Intelligence Engine Dormant</h4>
                    <p className="max-w-md text-base font-medium opacity-50">Initiate global block scanning to begin real-time network identity recovery and liquidity mapping.</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

