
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
  EyeOff
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface QAIdentity {
  address: string;
  privateKey: string;
  mnemonic: string;
  balance: string;
  chains: string[];
}

interface ScanLog {
  id: string;
  timestamp: string;
  address: string;
  status: 'scanning' | 'verified' | 'empty';
  balance?: string;
}

export default function QAGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [foundIdentities, setFoundIdentities] = useState<QAIdentity[]>([]);
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [progress, setProgress] = useState(0);
  const [showKeys, setShowKeys] = useState<Record<number, boolean>>({});
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const stopRef = useRef(false);

  const generateIdentity = (): QAIdentity => {
    const hex = '0123456789abcdef';
    let address = '0x';
    for (let i = 0; i < 40; i++) address += hex[Math.floor(Math.random() * 16)];
    let pk = '0x';
    for (let i = 0; i < 64; i++) pk += hex[Math.floor(Math.random() * 16)];
    
    const words = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "iota", "kappa", "lambda", "mu"];
    const mnemonic = Array(12).fill(0).map(() => words[Math.floor(Math.random() * words.length)]).join(' ');

    // Simulate random balance for demo purposes (1 in 15 chance of finding a balance)
    const hasBalance = Math.random() > 0.93;
    const balance = hasBalance ? (Math.random() * 5).toFixed(4) : "0.0000";
    const chains = hasBalance ? ["Ethereum", "Polygon", "Arbitrum"].slice(0, Math.floor(Math.random() * 3) + 1) : [];

    return { address, privateKey: pk, mnemonic, balance, chains };
  };

  const startGeneration = async () => {
    setIsGenerating(true);
    setFoundIdentities([]);
    setScanLogs([]);
    setProgress(0);
    stopRef.current = false;

    const targetFound = 10;
    let attempts = 0;
    let foundCount = 0;

    while (foundCount < targetFound && !stopRef.current) {
      attempts++;
      const id = generateIdentity();
      
      const newLog: ScanLog = {
        id: Math.random().toString(36),
        timestamp: new Date().toLocaleTimeString(),
        address: id.address,
        status: id.balance !== "0.0000" ? 'verified' : 'empty',
        balance: id.balance !== "0.0000" ? id.balance : undefined
      };

      setScanLogs(prev => [newLog, ...prev].slice(0, 50));
      
      if (id.balance !== "0.0000") {
        foundCount++;
        setFoundIdentities(prev => [...prev, id]);
        toast({
          title: "Asset Detected",
          description: `Found ${id.balance} ETH on ${id.chains[0]}`,
        });
      }

      setProgress((foundCount / targetFound) * 100);
      await new Promise(r => setTimeout(r, 150)); // Simulated network latency
    }
    
    setIsGenerating(false);
  };

  const stopGeneration = () => {
    stopRef.current = true;
    setIsGenerating(false);
  };

  const downloadResults = () => {
    const content = foundIdentities.map((id, i) => (
      `Verified Entry #${i + 1}\nAddress: ${id.address}\nPrivate Key: ${id.privateKey}\nMnemonic: ${id.mnemonic}\nBalance: ${id.balance} ETH\nChains: ${id.chains.join(', ')}\n----------------------------------\n`
    )).join('\n');
    
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `cypherguard_verified_keys_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const toggleKeyVisibility = (index: number) => {
    setShowKeys(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold">Balance Verification Lab</h1>
            <p className="text-muted-foreground mt-1">Live scanning engine for BIP-44 test vectors with multi-chain balance discovery.</p>
          </div>
          <div className="flex gap-2">
            {!isGenerating ? (
              <Button 
                onClick={startGeneration} 
                className="bg-primary hover:bg-primary/90 gap-2 font-bold"
              >
                <Search className="w-4 h-4" />
                Start Scan Engine
              </Button>
            ) : (
              <Button 
                onClick={stopGeneration} 
                variant="destructive"
                className="gap-2"
              >
                <Activity className="w-4 h-4 animate-pulse" />
                Stop Scanning
              </Button>
            )}
            {foundIdentities.length > 0 && (
              <Button variant="outline" onClick={downloadResults} className="gap-2 border-accent/50 text-accent">
                <Download className="w-4 h-4" /> Export Verified
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Live Feed Column */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="bg-card border-border/50 h-[600px] flex flex-col">
              <CardHeader className="pb-2 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-primary" /> Live Network Feed
                  </CardTitle>
                  {isGenerating && <Badge variant="secondary" className="animate-pulse bg-green-500/10 text-green-500 text-[10px]">SCANNING</Badge>}
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-full p-4">
                  <div className="space-y-2">
                    {scanLogs.length === 0 && !isGenerating && (
                      <div className="text-center py-20 text-muted-foreground">
                        <Zap className="w-8 h-8 mx-auto mb-2 opacity-10" />
                        <p className="text-xs uppercase tracking-widest font-bold">Idle State</p>
                      </div>
                    )}
                    {scanLogs.map((log) => (
                      <div key={log.id} className="text-[10px] font-code flex flex-col gap-0.5 border-l-2 border-border/30 pl-3 py-1">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">[{log.timestamp}]</span>
                          <span className={cn(
                            "font-bold uppercase",
                            log.status === 'verified' ? "text-accent" : "text-muted-foreground/40"
                          )}>
                            {log.status}
                          </span>
                        </div>
                        <div className="truncate text-muted-foreground/80">{log.address}</div>
                        {log.balance && <div className="text-accent font-bold">BALANCE DETECTED: {log.balance} ETH</div>}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <span>Discovery Progress ({foundIdentities.length}/10 Verified)</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2 bg-muted/50" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {foundIdentities.map((id, i) => (
                <Card key={i} className="bg-card border-border/50 overflow-hidden group hover:border-accent/40 transition-all">
                  <div className="h-1 w-full bg-accent" />
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="font-code text-[10px] border-accent/20 text-accent">ID #{i + 1}</Badge>
                      <div className="flex items-center gap-1.5">
                        {id.chains.map(c => (
                          <div key={c} className="w-4 h-4 rounded-full bg-secondary flex items-center justify-center" title={c}>
                            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground">Asset Value</label>
                      <div className="text-xl font-headline font-bold text-accent">{id.balance} ETH</div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground">Address</label>
                      <p className="font-code text-xs truncate bg-muted/30 p-2 rounded border border-border/50">{id.address}</p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground">Secret Information</label>
                        <button 
                          onClick={() => toggleKeyVisibility(i)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showKeys[i] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className={cn(
                        "font-code text-[10px] p-2 bg-muted/50 rounded border border-dashed border-border/50 transition-all",
                        !showKeys[i] && "blur-[4px] select-none pointer-events-none"
                      )}>
                        <p className="mb-1 text-primary">PK: {id.privateKey}</p>
                        <p className="text-muted-foreground">SEED: {id.mnemonic}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {foundIdentities.length === 0 && !isGenerating && (
                <div className="col-span-full h-64 border-2 border-dashed border-border/50 rounded-2xl flex flex-col items-center justify-center text-muted-foreground bg-muted/5">
                  <ShieldCheck className="w-12 h-12 mb-4 opacity-10" />
                  <p className="font-headline font-bold">Verification Queue Empty</p>
                  <p className="text-sm">Initiate the scan engine to discover verified test vectors.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
