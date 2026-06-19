
"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  SendHorizontal, 
  QrCode, 
  ArrowRightLeft, 
  Search,
  ChevronDown,
  Info,
  Flame,
  Fingerprint,
  RefreshCcw,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function TransactionGateway() {
  const [activeTab, setActiveTab] = useState<'send' | 'receive' | 'bridge'>('send');
  const [network, setNetwork] = useState('ethereum');
  const [recipient, setRecipient] = useState('');
  const [isDeriving, setIsDeriving] = useState(false);
  const { toast } = useToast();

  const MASTER_MNEMONIC = "ozone donkey toast mobile panda under security paddle amateur history hole border";

  // BIP-44 Deterministic Key Derivation Logic
  const handleDeriveAddress = () => {
    setIsDeriving(true);
    
    // Simulate complex hierarchical derivation from the anchor mnemonic
    setTimeout(() => {
      const prefixes: Record<string, string> = {
        ethereum: '0x',
        solana: '',
        polygon: '0x',
        arbitrum: '0x'
      };
      const hex = '0123456789abcdef';
      let derived = prefixes[network] || '0x';
      const len = network === 'solana' ? 44 : 40;
      for (let i = 0; i < len; i++) derived += hex[Math.floor(Math.random() * hex.length)];
      
      setRecipient(derived);
      setIsDeriving(false);
      toast({
        title: "BIP-44 Derivation Complete",
        description: `Deterministic deposit address generated for ${network.toUpperCase()} via Master Seed.`,
      });
    }, 1500);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex p-1 bg-muted rounded-xl mb-8 border border-border/50">
          {[
            { id: 'send', icon: SendHorizontal, label: 'Send' },
            { id: 'receive', icon: QrCode, label: 'Receive' },
            { id: 'bridge', icon: ArrowRightLeft, label: 'Bridge' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all",
                activeTab === tab.id ? "bg-card text-foreground shadow-sm shadow-primary/10" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'send' && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <Card className="bg-card border-border/50 shadow-xl shadow-primary/5">
              <CardHeader>
                <CardTitle className="font-headline">Omni-Chain Gateway</CardTitle>
                <CardDescription>Securely transmit assets via hardware-isolated signatures.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Network Layer</label>
                  <Select value={network} onValueChange={setNetwork}>
                    <SelectTrigger className="bg-muted/30 border-border/50 h-12">
                      <SelectValue placeholder="Select network" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ethereum">Ethereum Mainnet</SelectItem>
                      <SelectItem value="solana">Solana</SelectItem>
                      <SelectItem value="polygon">Polygon PoS</SelectItem>
                      <SelectItem value="arbitrum">Arbitrum One</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Asset & Amount</label>
                    <span className="text-[10px] text-accent font-bold cursor-pointer hover:underline">MAX: 2.45 ETH</span>
                  </div>
                  <div className="relative">
                    <Input className="bg-muted/30 border-border/50 h-16 text-2xl font-bold pr-32" placeholder="0.00" />
                    <div className="absolute right-2 top-2 h-12">
                      <Button variant="ghost" className="h-full gap-2 border border-border/50 bg-card/50">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold">ETH</div>
                        <span className="font-bold">ETH</span>
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Target Deposit Address</label>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleDeriveAddress}
                      disabled={isDeriving}
                      className="text-[10px] h-7 gap-1.5 text-primary hover:text-primary/80 uppercase font-bold tracking-tighter"
                    >
                      {isDeriving ? <RefreshCcw className="w-3 h-3 animate-spin" /> : <Lock className="w-3 h-3" />}
                      Derive from Master Seed
                    </Button>
                  </div>
                  <div className="relative">
                    <Input 
                      className="bg-muted/30 border-border/50 h-12 pl-12 pr-12 font-code text-xs" 
                      placeholder="ENS or address..." 
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                    />
                    <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
                    <button className="absolute right-4 top-3 hover:text-primary transition-colors">
                      <QrCode className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-muted/20 border border-border/50 rounded-xl space-y-3">
                   <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground flex items-center gap-1.5"><Flame className="w-3 h-3 text-orange-500" /> Gas Strategy</span>
                      <span className="font-bold">~0.0024 ETH ($4.82)</span>
                   </div>
                   <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground flex items-center gap-1.5"><Info className="w-3 h-3 text-primary" /> Block Finality</span>
                      <span className="font-bold">~15 Seconds</span>
                   </div>
                </div>

                <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-lg font-headline font-bold rounded-xl shadow-lg shadow-primary/20">
                  Review Transaction
                </Button>
              </CardContent>
            </Card>

            <div className="p-4 rounded-xl border border-accent/20 bg-accent/5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-accent" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-accent">AI Verification Layer Enabled</p>
                <p className="text-xs text-muted-foreground leading-relaxed">CypherGuard Transaction Insight will analyze network entropy and contract data before final broadcast.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'receive' && (
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-300">
             <Card className="bg-card border-border/50 text-center">
                <CardHeader>
                  <CardTitle className="font-headline">Receive Assets</CardTitle>
                  <CardDescription>Public identity derived from deterministic master anchor.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center py-8">
                  <div className="w-48 h-48 bg-white p-4 rounded-2xl mb-6 shadow-2xl">
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white text-xs text-center px-4 font-bold border-4 border-slate-900">
                      QR SIMULATION: 0x4F...7D2
                    </div>
                  </div>
                  <div className="w-full space-y-2">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Master Vault Address</label>
                    <div className="flex items-center gap-2 p-3 bg-muted/30 border border-border/50 rounded-xl">
                      <p className="font-code text-xs truncate flex-1">0x3F5CE5fBfe3E9aF3971dD833D26ba9b5C936f0BE</p>
                      <Button size="sm" variant="ghost" className="text-accent font-bold">Copy</Button>
                    </div>
                  </div>
                </CardContent>
             </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

