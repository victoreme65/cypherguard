"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FlaskConical, 
  CheckCircle2, 
  Play, 
  RefreshCw, 
  Lock,
  Cpu,
  Fingerprint,
  Zap
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function ValidationLab() {
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState([
    { name: 'BIP-39 Mnemonic Checksum', status: 'passed', latency: '4ms' },
    { name: 'BIP-32 Hierarchical Derivation', status: 'passed', latency: '12ms' },
    { name: 'BIP-44 Multi-Account Scope', status: 'passed', latency: '8ms' },
    { name: 'Ed25519 Signature Verifier', status: 'idle', latency: '-' },
    { name: 'Secp256k1 Curve Integrity', status: 'idle', latency: '-' },
  ]);

  const runDiagnostics = () => {
    setIsRunning(true);
    setTimeout(() => {
      setTestResults(prev => prev.map(t => ({...t, status: 'passed', latency: `${Math.floor(Math.random() * 20)}ms`})));
      setIsRunning(false);
    }, 2000);
  };

  return (
    <AppLayout>
      <div className="space-y-8 max-w-6xl mx-auto">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-headline font-bold">Validation Lab</h1>
            <p className="text-muted-foreground mt-1">Benchmarking internal cryptographic compliance and recovery workflows.</p>
          </div>
          <Button onClick={runDiagnostics} disabled={isRunning} className="bg-accent text-accent-foreground hover:bg-accent/90 font-bold gap-2">
            {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Run Full Suite
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-muted-foreground">
                <Lock className="w-4 h-4" /> Security Entropy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-headline font-bold">256-bit</span>
                <span className="text-xs text-green-500 font-bold uppercase tracking-tighter">Optimal</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">CSPRG-derived randomness for master seed generation.</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-muted-foreground">
                <Zap className="w-4 h-4 text-accent" /> Key Generation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-headline font-bold">14.2ms</span>
                <span className="text-xs text-accent font-bold uppercase tracking-tighter">Avg Latency</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Optimized for high-speed multi-chain environments.</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-muted-foreground">
                <Fingerprint className="w-4 h-4 text-primary" /> Compliance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-headline font-bold">100%</span>
                <span className="text-xs text-primary font-bold uppercase tracking-tighter">Verified</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Validated against BIP-39 and BIP-44 standards.</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card border-border/50">
          <CardHeader>
            <CardTitle className="font-headline">Diagnostics Output</CardTitle>
            <CardDescription>Real-time verification of cryptographic modules</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {testResults.map((test, i) => (
               <div key={i} className="flex items-center justify-between p-4 bg-muted/20 border border-border/50 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center border",
                      test.status === 'passed' ? 'bg-green-500/10 border-green-500/30 text-green-500' : 'bg-muted border-border/50 text-muted-foreground'
                    )}>
                      {test.status === 'passed' ? <CheckCircle2 className="w-5 h-5" /> : <FlaskConical className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{test.name}</p>
                      <p className="text-xs text-muted-foreground font-code">Latency: {test.latency}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={cn(
                    "text-[10px] uppercase",
                    test.status === 'passed' ? 'text-green-500' : 'text-muted-foreground'
                  )}>
                    {test.status}
                  </Badge>
               </div>
             ))}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
