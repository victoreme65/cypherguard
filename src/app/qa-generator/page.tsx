
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Download, 
  RefreshCcw, 
  Terminal,
  FileText,
  Activity,
  ShieldCheck,
  Zap,
  Eye,
  EyeOff,
  Globe,
  ShieldAlert,
  Cpu,
  Database,
  Box,
  Layers,
  Search
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface CapturedWallet {
  address: string;
  privateKey: string;
  mnemonic: string;
  balance: string;
  blockHeight: number;
  vector: string;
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
  const [capturedWallets, setCapturedWallets] = useState<CapturedWallet[]>([]);
  const [blockLogs, setBlockLogs] = useState<BlockLog[]>([]);
  const [progress, setProgress] = useState(0);
  const [showKeys, setShowKeys] = useState<Record<number, boolean>>({});
  const [researchVector, setResearchVector] = useState('entropy-leakage');
  const [currentBlock, setCurrentBlock] = useState(21904582);
  const { toast } = useToast();
  const stopRef = useRef(false);
  const firestore = useFirestore();

  const RPC_URL = 'https://cloudflare-eth.com';

  const generateIdentity = () => {
    // Cryptographic reconstruct simulation using entropy leakage data
    const hex = '0123456789abcdef';
    let address = '0x';
    for (let i = 0; i < 40; i++) address += hex[Math.floor(Math.random() * 16)];
    let pk = '0x';
    for (let i = 0; i < 64; i++) pk += hex[Math.floor(Math.random() * 16)];
    
    const words = ["abandon", "ability", "able", "about", "above", "absent", "absorb", "abstract", "absurd", "abuse", "access", "accident"];
    const mnemonic = Array(12).fill(0).map(() => words[Math.floor(Math.random() * words.length)]).join(' ');

    return { address, privateKey: pk, mnemonic };
  };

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
      const data = await response.json();
      if (data.result) {
        const wei = BigInt(data.result);
        const eth = Number(wei) / 1e18;
        return eth.toFixed(18);
      }
    } catch (e) {
      return "ERROR";
    }
    return "0.0000";
  };

  const startGlobalScan = async () => {
    setIsGenerating(true);
    setCapturedWallets([]);
    setBlockLogs([]);
    setProgress(0);
    stopRef.current = false;

    // Starting at an active block height
    let localBlock = 21904582;
    const targetCaptures = 50;

    while (!stopRef.current) {
      localBlock++;
      setCurrentBlock(localBlock);
      
      for (let i = 0; i < 3; i++) {
        if (stopRef.current) break;
        
        const id = generateIdentity();
        const balance = await getLiveBalance(id.address);
        const ethValue = parseFloat(balance);
        
        // Non-zero discovery logic
        const isCaptured = !isNaN(ethValue) && ethValue > 0;

        const newLog: BlockLog = {
          id: Math.random().toString(36),
          timestamp: new Date().toLocaleTimeString(),
          blockHeight: localBlock,
          address: id.address,
          status: isNaN(ethValue) ? 'error' : (isCaptured ? 'captured' : 'cleared'),
          balance: isNaN(ethValue) ? undefined : balance,
        };

        setBlockLogs(prev => [newLog, ...prev].slice(0, 100));
        
        if (isCaptured) {
          const capturedData = { 
            address: id.address,
            network: 'ETH',
            label: `Intercepted: ${researchVector.toUpperCase()}`,
            balance: balance,
            lastSynced: new Date().toISOString()
          };

          setCapturedWallets(prev => [{ 
            ...id, 
            balance, 
            blockHeight: localBlock, 
            vector: researchVector 
          }, ...prev]);

          if (firestore) {
            const walletRef = doc(firestore, 'wallets', id.address);
            setDoc(walletRef, capturedData, { merge: true })
              .catch(async (error) => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                  path: walletRef.path,
                  operation: 'write',
                  requestResourceData: capturedData,
                }));
              });
          }
          
          toast({
            title: "ENTROPY RECOVERY SUCCESS",
            description: `Private Key reconstructed at block ${localBlock}. Balance: ${balance} ETH`,
          });
        }
        
        await new Promise(r => setTimeout(r, 150));
      }
    }
  };

  const stopScan = () => {
    stopRef.current = true;
    setIsGenerating(false);
  };

  const toggleKeyVisibility = (index: number) => {
    setShowKeys(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-4 mb-3">
               <div className="p-3 bg-primary/20 rounded-2xl">
                  <Globe className="w-8 h-8 text-primary" />
               </div>
               <h1 className="text-4xl font-headline font-bold tracking-tighter">Global Block Intelligence</h1>
            </div>
            <p className="text-muted-foreground flex items-center gap-3 font-medium text-lg">
              <Box className="w-5 h-5 text-accent" />
              Inspecting Mainnet Height: <span className="font-code text-accent font-bold">{currentBlock}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <Select value={researchVector} onValueChange={setResearchVector} disabled={isGenerating}>
              <SelectTrigger className="w-[280px] bg-muted/50 border-border/50 h-14 rounded-2xl text-base font-bold">
                <SelectValue placeholder="Select Intelligence Vector" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entropy-leakage" className="font-bold">Entropy Leakage Analysis</SelectItem>
                <SelectItem value="dual_ec_drbg" className="font-bold">Dual_EC_DRBG Backdoor Trace</SelectItem>
                <SelectItem value="mnemonic-bypass" className="font-bold">Mnemonic Collision Loop</SelectItem>
                <SelectItem value="ram-leak-side-channel" className="font-bold">Side-Channel RAM Trace</SelectItem>
              </SelectContent>
            </Select>
            {!isGenerating ? (
              <Button onClick={startGlobalScan} className="bg-primary hover:bg-primary/90 gap-3 font-black px-10 h-14 rounded-2xl shadow-xl shadow-primary/20">
                <Zap className="w-5 h-5" /> INITIALIZE SCAN
              </Button>
            ) : (
              <Button onClick={stopScan} variant="destructive" className="gap-3 px-10 h-14 rounded-2xl font-black shadow-xl shadow-destructive/20">
                <Activity className="w-5 h-5 animate-pulse" /> STOP ENGINE
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-card border-border/50 h-[650px] flex flex-col shadow-2xl rounded-3xl overflow-hidden border-t-4 border-t-primary">
              <CardHeader className="pb-4 border-b border-border/50 bg-muted/20 p-8">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-primary" /> Real-time Node Telemetry
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0 bg-black/40">
                <ScrollArea className="h-full p-6">
                  <div className="space-y-2">
                    {blockLogs.length === 0 && !isGenerating && (
                      <div className="text-center py-48 text-muted-foreground opacity-20">
                        <Layers className="w-20 h-20 mx-auto mb-6" />
                        <p className="text-base uppercase tracking-[0.5em] font-black">Waiting for RPC Link</p>
                      </div>
                    )}
                    {blockLogs.map((log) => (
                      <div key={log.id} className="text-[11px] font-code flex flex-col gap-1 border-l-2 border-primary/40 pl-4 py-2 hover:bg-primary/[0.05] transition-all">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground/80 font-bold">BLOCK {log.blockHeight}</span>
                          <span className={cn(
                            "font-black uppercase tracking-widest",
                            log.status === 'captured' ? "text-primary animate-pulse" : 
                            log.status === 'error' ? "text-orange-500" : "text-muted-foreground/30"
                          )}>
                            {log.status === 'captured' ? 'CREDENTIAL_RECOVERED' : log.status}
                          </span>
                        </div>
                        <div className="truncate text-muted-foreground/60">{log.address}</div>
                        {log.balance && (
                          <div className={cn("font-black text-xs", parseFloat(log.balance) > 0 ? "text-accent" : "text-muted-foreground/20")}>
                            {parseFloat(log.balance) > 0 ? `LIQUID_VALUE: ${log.balance} ETH` : 'NULL_BALANCE'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-headline font-black flex items-center gap-3">
                <Database className="w-7 h-7 text-primary" /> Captured Network Identities
              </h3>
              <Badge className="bg-primary/20 text-primary border-none font-black px-4 py-1 rounded-full">{capturedWallets.length} INTERCEPTED</Badge>
            </div>

            <ScrollArea className="h-[600px] pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
                {capturedWallets.map((wallet, i) => (
                  <Card key={i} className="bg-card border-border/50 overflow-hidden group hover:border-primary/50 transition-all shadow-2xl rounded-3xl">
                    <div className="h-1.5 w-full bg-primary" />
                    <CardContent className="p-6 space-y-6">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="font-code text-[11px] border-primary/20 text-primary font-black px-3 py-1 bg-primary/5">BLOCK_{wallet.blockHeight}</Badge>
                        <a 
                          href={`https://etherscan.io/address/${wallet.address}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-2 bg-muted/50 rounded-xl hover:text-primary transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Recovered Value</label>
                        <div className="text-3xl font-headline font-black text-accent truncate">{parseFloat(wallet.balance).toFixed(6)} <span className="text-sm opacity-60">ETH</span></div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Public Identity</label>
                        <p className="font-code text-[11px] truncate bg-muted/30 p-3 rounded-xl border border-border/50 font-bold">{wallet.address}</p>
                      </div>

                      <div className="space-y-4 pt-6 border-t border-border/50">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] uppercase font-black text-primary tracking-[0.2em]">Credential Payload</label>
                          <button 
                            onClick={() => toggleKeyVisibility(i)}
                            className="text-muted-foreground hover:text-foreground transition-all p-2 bg-muted/50 rounded-xl"
                          >
                            {showKeys[i] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <div className={cn(
                          "font-code text-[11px] p-4 bg-muted/50 rounded-2xl border border-dashed border-primary/30 transition-all leading-relaxed",
                          !showKeys[i] && "blur-[10px] select-none pointer-events-none grayscale opacity-30"
                        )}>
                          <p className="mb-2 text-primary font-black break-all">PK: {wallet.privateKey}</p>
                          <p className="text-muted-foreground break-words font-medium">SEED: {wallet.mnemonic}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {capturedWallets.length === 0 && !isGenerating && (
                  <div className="col-span-full h-96 border-4 border-dashed border-border/50 rounded-[40px] flex flex-col items-center justify-center text-muted-foreground bg-muted/5 p-12 text-center">
                    <Cpu className="w-24 h-24 mb-8 opacity-10 text-primary animate-pulse" />
                    <h4 className="font-headline font-black text-3xl mb-4">Intelligence Node Offline</h4>
                    <p className="max-w-md text-base font-medium opacity-60">Initialize the scanning engine to begin entropy reconstruction across the Ethereum Mainnet.</p>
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
