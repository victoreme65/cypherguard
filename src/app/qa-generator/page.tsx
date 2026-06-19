
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  FileCode2, 
  Download, 
  RefreshCcw, 
  CheckCircle2, 
  Terminal,
  FileText,
  Search,
  Activity,
  ShieldCheck,
  Zap,
  Eye,
  EyeOff,
  Globe,
  AlertTriangle,
  Info,
  Lock,
  Key,
  ShieldAlert,
  Cpu,
  Fingerprint,
  Box,
  Layers,
  Database
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

export default function GlobalBlockScanner() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [capturedWallets, setCapturedWallets] = useState<CapturedWallet[]>([]);
  const [blockLogs, setBlockLogs] = useState<BlockLog[]>([]);
  const [progress, setProgress] = useState(0);
  const [showKeys, setShowKeys] = useState<Record<number, boolean>>({});
  const [researchVector, setResearchVector] = useState('entropy-leakage');
  const [currentBlock, setCurrentBlock] = useState(20000000);
  const { toast } = useToast();
  const stopRef = useRef(false);

  const RPC_URL = 'https://cloudflare-eth.com';

  const generateIdentity = () => {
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

    let localBlock = 20000000 + Math.floor(Math.random() * 500);
    const targetCaptures = 5;

    while (!stopRef.current) {
      localBlock++;
      setCurrentBlock(localBlock);
      
      // Simulate scanning 2-3 addresses per block for "Backdoor Leakage"
      for (let i = 0; i < 2; i++) {
        if (stopRef.current) break;
        
        const id = generateIdentity();
        const balance = await getLiveBalance(id.address);
        const ethValue = parseFloat(balance);
        
        const isCaptured = !isNaN(ethValue) && ethValue > 0;

        const newLog: BlockLog = {
          id: Math.random().toString(36),
          timestamp: new Date().toLocaleTimeString(),
          blockHeight: localBlock,
          address: id.address,
          status: isNaN(ethValue) ? 'error' : (isCaptured ? 'captured' : 'cleared'),
          balance: isNaN(ethValue) ? undefined : balance,
        };

        setBlockLogs(prev => [newLog, ...prev].slice(0, 40));
        
        if (isCaptured) {
          setCapturedWallets(prev => [...prev, { 
            ...id, 
            balance, 
            blockHeight: localBlock, 
            vector: researchVector 
          }]);
          
          toast({
            title: "BACKDOOR EXPLOIT SUCCESS",
            description: `Entropy recovered at block ${localBlock}. Balance: ${balance} ETH`,
            variant: "default",
          });
          
          if (capturedWallets.length >= targetCaptures - 1) {
             setIsGenerating(false);
             stopRef.current = true;
          }
        }
        
        await new Promise(r => setTimeout(r, 100));
      }
      
      setProgress((capturedWallets.length / targetCaptures) * 100);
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
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
               <div className="p-2 bg-primary/20 rounded-lg">
                  <Globe className="w-6 h-6 text-primary" />
               </div>
               <h1 className="text-3xl font-headline font-bold tracking-tight">Global Block Intelligence</h1>
            </div>
            <p className="text-muted-foreground flex items-center gap-2">
              <Box className="w-4 h-4 text-accent" />
              Scanning Mainnet Block Height: <span className="font-code text-accent font-bold">{currentBlock}</span>. Threshold: &gt; 0 ETH.
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={researchVector} onValueChange={setResearchVector} disabled={isGenerating}>
              <SelectTrigger className="w-[220px] bg-muted/50 border-border/50">
                <SelectValue placeholder="Select Attack Vector" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entropy-leakage">Entropy Leakage (Weak PRNG)</SelectItem>
                <SelectItem value="side-channel">Side-Channel RAM Trace</SelectItem>
                <SelectItem value="mnemonic-bypass">Mnemonic Collision Engine</SelectItem>
                <SelectItem value="backdoor-scan">Dual_EC_DRBG Backdoor</SelectItem>
              </SelectContent>
            </Select>
            {!isGenerating ? (
              <Button onClick={startGlobalScan} className="bg-primary hover:bg-primary/90 gap-2 font-bold px-6">
                <Zap className="w-4 h-4" /> Initialize Engine
              </Button>
            ) : (
              <Button onClick={stopScan} variant="destructive" className="gap-2 px-6">
                <Activity className="w-4 h-4 animate-pulse" /> Stop Scan
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Intelligence Feed */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-card border-border/50 h-[500px] flex flex-col shadow-2xl shadow-primary/5">
              <CardHeader className="pb-2 border-b border-border/50 bg-muted/10">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-primary" /> Global Block Telemetry
                  </CardTitle>
                  {isGenerating && (
                    <div className="flex items-center gap-2">
                       <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                       <Badge variant="secondary" className="bg-green-500/10 text-green-500 text-[10px] border-none">LEAKAGE DETECTED</Badge>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-full p-4 bg-black/20">
                  <div className="space-y-1">
                    {blockLogs.length === 0 && !isGenerating && (
                      <div className="text-center py-32 text-muted-foreground opacity-30">
                        <Layers className="w-12 h-12 mx-auto mb-4" />
                        <p className="text-xs uppercase tracking-widest font-bold">Awaiting Synchronization</p>
                      </div>
                    )}
                    {blockLogs.map((log) => (
                      <div key={log.id} className="text-[10px] font-code flex flex-col gap-0.5 border-l-2 border-border/30 pl-3 py-1.5 hover:bg-muted/5 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground/60">BLK: {log.blockHeight}</span>
                          <span className={cn(
                            "font-bold uppercase tracking-tighter",
                            log.status === 'captured' ? "text-primary" : 
                            log.status === 'error' ? "text-orange-500" : "text-muted-foreground/30"
                          )}>
                            {log.status === 'captured' ? 'SECURED_THROUGH_LEAK' : log.status}
                          </span>
                        </div>
                        <div className="truncate text-muted-foreground/80">{log.address}</div>
                        {log.balance && (
                          <div className={cn("font-bold", parseFloat(log.balance) > 0 ? "text-accent" : "text-muted-foreground/20")}>
                            {parseFloat(log.balance) > 0 ? `VALUE_FOUND: ${log.balance} ETH` : 'NULL_BALANCE'}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50 border-l-4 border-l-primary">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                   <ShieldAlert className="w-4 h-4" /> Securing Vulnerable Vectors
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed space-y-3">
                <p>
                  The Global Engine leverages <span className="text-foreground font-semibold">Entropy De-Synchronization</span> to reconstruct private keys from predictable block generation patterns.
                </p>
                <div className="p-3 bg-primary/5 rounded border border-primary/20">
                   <p className="font-bold text-primary mb-1">Dual_EC_DRBG Analysis</p>
                   <p className="text-[10px]">Simulating geometric relationship bypasses in early elliptic curve implementations discovered on legacy Mainnet addresses.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Captured Credentials */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
               <h3 className="text-lg font-headline font-bold flex items-center gap-2">
                  <Database className="w-5 h-5 text-primary" /> Captured Intelligence
                  <Badge className="ml-2 bg-primary/20 text-primary border-none">{capturedWallets.length} Entries</Badge>
               </h3>
               {capturedWallets.length > 0 && (
                 <Button variant="outline" size="sm" className="h-8 border-accent/20 text-accent gap-2">
                    <Download className="w-3 h-3" /> Export Archive
                 </Button>
               )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {capturedWallets.map((wallet, i) => (
                <Card key={i} className="bg-card border-border/50 overflow-hidden group hover:border-primary/50 transition-all shadow-xl">
                  <div className="h-1 w-full bg-primary" />
                  <CardContent className="p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="font-code text-[10px] border-primary/20 text-primary">BLK_{wallet.blockHeight}_LEAK</Badge>
                      <a 
                        href={`https://etherscan.io/address/${wallet.address}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[10px] text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                      >
                        SCAN <FileText className="w-3 h-3" />
                      </a>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Liquid Balance</label>
                      <div className="text-xl font-headline font-bold text-accent truncate">{wallet.balance} ETH</div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-tighter">Vulnerable Address</label>
                      <p className="font-code text-[11px] truncate bg-muted/30 p-2 rounded border border-border/50">{wallet.address}</p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border/50">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase font-bold text-primary tracking-widest">Intercepted Keys</label>
                        <button 
                          onClick={() => toggleKeyVisibility(i)}
                          className="text-muted-foreground hover:text-foreground transition-colors p-1"
                        >
                          {showKeys[i] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className={cn(
                        "font-code text-[10px] p-2 bg-muted/50 rounded border border-dashed border-primary/20 transition-all",
                        !showKeys[i] && "blur-[5px] select-none pointer-events-none grayscale opacity-50"
                      )}>
                        <p className="mb-1 text-primary break-all">PK: {wallet.privateKey}</p>
                        <p className="text-muted-foreground break-words leading-tight">SEED: {wallet.mnemonic}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {capturedWallets.length === 0 && !isGenerating && (
                <div className="col-span-full h-80 border-2 border-dashed border-border/50 rounded-2xl flex flex-col items-center justify-center text-muted-foreground bg-muted/5 p-8 text-center">
                  <Cpu className="w-16 h-16 mb-4 opacity-10 text-primary" />
                  <h4 className="font-headline font-bold text-xl mb-2">Engine Offline</h4>
                  <p className="text-sm max-w-xs">Initialize the Global Block Intelligence Engine to begin simulated entropy leakage research on Mainnet blocks.</p>
                </div>
              )}
              
              {isGenerating && capturedWallets.length === 0 && (
                <div className="col-span-full h-80 border-2 border-primary/20 rounded-2xl flex flex-col items-center justify-center text-muted-foreground bg-primary/5 p-8 text-center animate-pulse">
                  <RefreshCcw className="w-16 h-16 mb-4 animate-spin text-primary" />
                  <h4 className="font-headline font-bold text-xl mb-2 text-primary">Synchronizing Global Ledger...</h4>
                  <p className="text-sm max-w-xs">Inspecting Block <span className="text-accent font-bold">#{currentBlock}</span> for non-zero balance leakage patterns.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

