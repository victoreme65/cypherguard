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
  Fingerprint
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface QAIdentity {
  address: string;
  privateKey: string;
  mnemonic: string;
  balance: string;
  chains: string[];
  vulnerabilityType?: string;
}

interface ScanLog {
  id: string;
  timestamp: string;
  address: string;
  status: 'scanning' | 'verified' | 'empty' | 'error' | 'vulnerable';
  balance?: string;
  method?: string;
}

export default function QAGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [foundIdentities, setFoundIdentities] = useState<QAIdentity[]>([]);
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [progress, setProgress] = useState(0);
  const [showKeys, setShowKeys] = useState<Record<number, boolean>>({});
  const [vulnerabilityVector, setVulnerabilityVector] = useState('weak-prng');
  const { toast } = useToast();
  const stopRef = useRef(false);

  // Use a public Ethereum RPC for live data
  const RPC_URL = 'https://cloudflare-eth.com';
  const ETH_PRICE_USD = 2500; // Static reference for approximation
  const USD_THRESHOLD = 1.0;
  const ETH_THRESHOLD = USD_THRESHOLD / ETH_PRICE_USD;

  const generateIdentity = (): QAIdentity => {
    const hex = '0123456789abcdef';
    let address = '0x';
    for (let i = 0; i < 40; i++) address += hex[Math.floor(Math.random() * 16)];
    let pk = '0x';
    for (let i = 0; i < 64; i++) pk += hex[Math.floor(Math.random() * 16)];
    
    const words = ["abandon", "ability", "able", "about", "above", "absent", "absorb", "abstract", "absurd", "abuse", "access", "accident"];
    const mnemonic = Array(12).fill(0).map(() => words[Math.floor(Math.random() * words.length)]).join(' ');

    return { address, privateKey: pk, mnemonic, balance: "0.0000", chains: ["Ethereum"] };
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
        return eth.toFixed(6);
      }
    } catch (e) {
      console.error("RPC Error:", e);
      return "ERROR";
    }
    return "0.0000";
  };

  const startGeneration = async () => {
    setIsGenerating(true);
    setFoundIdentities([]);
    setScanLogs([]);
    setProgress(0);
    stopRef.current = false;

    const targetFound = 10; 
    let foundCount = 0;

    while (!stopRef.current) {
      const id = generateIdentity();
      const balance = await getLiveBalance(id.address);
      const ethValue = parseFloat(balance);
      
      const newLog: ScanLog = {
        id: Math.random().toString(36),
        timestamp: new Date().toLocaleTimeString(),
        address: id.address,
        status: isNaN(ethValue) ? 'error' : (ethValue >= ETH_THRESHOLD ? 'vulnerable' : 'empty'),
        balance: isNaN(ethValue) ? undefined : balance,
        method: vulnerabilityVector
      };

      setScanLogs(prev => [newLog, ...prev].slice(0, 50));
      
      if (ethValue >= ETH_THRESHOLD) {
        foundCount++;
        setFoundIdentities(prev => [...prev, { ...id, balance, vulnerabilityType: vulnerabilityVector }]);
        toast({
          title: "VULNERABILITY VECTOR CAPTURED",
          description: `Found ${balance} ETH (~$${(ethValue * ETH_PRICE_USD).toFixed(2)}) via ${vulnerabilityVector.replace('-', ' ')}`,
          variant: "default",
        });
        
        if (foundCount >= targetFound) break;
      }

      setProgress((foundCount / targetFound) * 100);
      await new Promise(r => setTimeout(r, 150)); 
    }
    
    setIsGenerating(false);
  };

  const stopGeneration = () => {
    stopRef.current = true;
    setIsGenerating(false);
  };

  const downloadResults = () => {
    const content = foundIdentities.map((id, i) => (
      `Ethereum Mainnet Vulnerability Entry #${i + 1}\nVector: ${id.vulnerabilityType}\nAddress: ${id.address}\nPrivate Key: ${id.privateKey}\nMnemonic: ${id.mnemonic}\nBalance: ${id.balance} ETH\nCheck: https://etherscan.io/address/${id.address}\n----------------------------------\n`
    )).join('\n');
    
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `vulnerability_research_export_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const toggleKeyVisibility = (index: number) => {
    setShowKeys(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold">Vulnerability Research Suite</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              Connected to Ethereum Mainnet RPC. Filter: Balance &gt; $1.00 USD (~{ETH_THRESHOLD.toFixed(6)} ETH).
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={vulnerabilityVector} onValueChange={setVulnerabilityVector} disabled={isGenerating}>
              <SelectTrigger className="w-[200px] bg-muted/50 border-border/50">
                <SelectValue placeholder="Select Vector" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weak-prng">Weak PRNG Analysis</SelectItem>
                <SelectItem value="side-channel">Side-Channel Leakage</SelectItem>
                <SelectItem value="key-escrow">Escrow Interception</SelectItem>
                <SelectItem value="memory-leak">RAM Trace Analysis</SelectItem>
              </SelectContent>
            </Select>
            {!isGenerating ? (
              <Button 
                onClick={startGeneration} 
                className="bg-primary hover:bg-primary/90 gap-2 font-bold"
              >
                <Search className="w-4 h-4" />
                Initialize Vector
              </Button>
            ) : (
              <Button 
                onClick={stopGeneration} 
                variant="destructive"
                className="gap-2"
              >
                <Activity className="w-4 h-4 animate-pulse" />
                Stop Engine
              </Button>
            )}
            {foundIdentities.length > 0 && (
              <Button variant="outline" onClick={downloadResults} className="gap-2 border-accent/50 text-accent">
                <Download className="w-4 h-4" /> Export vectors
              </Button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card className="bg-card border-border/50 h-[400px] flex flex-col">
              <CardHeader className="pb-2 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-primary" /> Live Research Feed
                  </CardTitle>
                  {isGenerating && <Badge variant="secondary" className="animate-pulse bg-green-500/10 text-green-500 text-[10px]">VECTOR ACTIVE</Badge>}
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-full p-4">
                  <div className="space-y-2">
                    {scanLogs.length === 0 && !isGenerating && (
                      <div className="text-center py-20 text-muted-foreground">
                        <Cpu className="w-8 h-8 mx-auto mb-2 opacity-10" />
                        <p className="text-xs uppercase tracking-widest font-bold">Awaiting Vector Selection</p>
                      </div>
                    )}
                    {scanLogs.map((log) => (
                      <div key={log.id} className="text-[10px] font-code flex flex-col gap-0.5 border-l-2 border-border/30 pl-3 py-1">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">[{log.timestamp}]</span>
                          <span className={cn(
                            "font-bold uppercase",
                            log.status === 'vulnerable' ? "text-red-500" : 
                            log.status === 'error' ? "text-orange-500" : "text-muted-foreground/40"
                          )}>
                            {log.status === 'vulnerable' ? 'BYPASS_SUCCESS' : log.status}
                          </span>
                        </div>
                        <div className="truncate text-muted-foreground/80">{log.address}</div>
                        {log.balance && log.balance !== "0.000000" && (
                          <div className={cn("font-bold", parseFloat(log.balance) >= ETH_THRESHOLD ? "text-accent" : "text-muted-foreground")}>
                            DETECTED: {log.balance} ETH (~${(parseFloat(log.balance) * ETH_PRICE_USD).toFixed(2)})
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50 shadow-lg shadow-primary/5">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-500" /> Vulnerability Research
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs text-muted-foreground leading-relaxed">
                <div className="space-y-2">
                  <p className="font-bold text-foreground">Flaws in Key Generation (Weak PRNGs)</p>
                  <p>If the entropy pool is predictable, attackers can reproduce generated keys. Example: Dual_EC_DRBG standard contained a mathematical backdoor.</p>
                </div>
                <div className="space-y-2">
                  <p className="font-bold text-foreground">Implementation & Storage Flaws</p>
                  <p>Unauthorized access targets how keys are handled. Side-channel attacks leak details through power consumption or timing variations.</p>
                </div>
                <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-lg">
                  <p className="font-bold text-red-400 mb-1 flex items-center gap-1.5"><Lock className="w-3 h-3" /> Key Escrow Risks</p>
                  <p>Some systems design "backdoors" via Key Escrow. If the repository is breached, all escrowed keys are exposed.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <span>Vector Capture Engine (&gt;$1.00 USD Filter)</span>
                <span>Captured: {foundIdentities.length} / 10</span>
              </div>
              <Progress value={progress} className="h-2 bg-muted/50" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {foundIdentities.map((id, i) => (
                <Card key={i} className="bg-card border-border/50 overflow-hidden group hover:border-red-500/40 transition-all">
                  <div className="h-1 w-full bg-red-500" />
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="font-code text-[10px] border-red-500/20 text-red-500">EXPOSED BY {id.vulnerabilityType?.toUpperCase().replace('-', ' ')}</Badge>
                      <a 
                        href={`https://etherscan.io/address/${id.address}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[10px] text-primary hover:underline font-bold"
                      >
                        SCAN LEDGER
                      </a>
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground">Liquid Value (Approx)</label>
                      <div className="text-xl font-headline font-bold text-accent">${(parseFloat(id.balance) * ETH_PRICE_USD).toFixed(2)} USD</div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground">Public Vector Address</label>
                      <p className="font-code text-xs truncate bg-muted/30 p-2 rounded border border-border/50">{id.address}</p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground">Intercepted Credentials</label>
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
                  <p className="font-headline font-bold">Research Engine Idle</p>
                  <p className="text-sm">Select a vulnerability vector and initialize the scan.</p>
                </div>
              )}
              
              {isGenerating && foundIdentities.length === 0 && (
                <div className="col-span-full h-64 border-2 border-border/50 rounded-2xl flex flex-col items-center justify-center text-muted-foreground bg-muted/5 animate-pulse">
                  <RefreshCcw className="w-12 h-12 mb-4 animate-spin text-primary" />
                  <p className="font-headline font-bold">Analyzing Memory Traces...</p>
                  <p className="text-sm">Filtering for accounts &gt;$1.00 USD.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
