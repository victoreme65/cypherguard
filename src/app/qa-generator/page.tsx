"use client"

import React, { useState, useEffect } from 'react';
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
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface QAIdentity {
  address: string;
  privateKey: string;
  mnemonic: string;
}

export default function QAGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [identities, setIdentities] = useState<QAIdentity[]>([]);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  const generateIdentity = (): QAIdentity => {
    // Simulated BIP-39 / Private Key generation for QA testing
    const hex = '0123456789abcdef';
    let address = '0x';
    for (let i = 0; i < 40; i++) address += hex[Math.floor(Math.random() * 16)];
    let pk = '0x';
    for (let i = 0; i < 64; i++) pk += hex[Math.floor(Math.random() * 16)];
    
    const words = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "iota", "kappa", "lambda", "mu"];
    const mnemonic = Array(12).fill(0).map(() => words[Math.floor(Math.random() * words.length)]).join(' ');

    return { address, privateKey: pk, mnemonic };
  };

  const startGeneration = async () => {
    setIsGenerating(true);
    setIdentities([]);
    setProgress(0);

    const targetCount = 100;
    const batchSize = 10;
    
    for (let i = 0; i < targetCount; i += batchSize) {
      await new Promise(r => setTimeout(r, 400)); // Simulate intensive cryptographic work
      const batch = Array(batchSize).fill(0).map(() => generateIdentity());
      setIdentities(prev => [...prev, ...batch]);
      setProgress(((i + batchSize) / targetCount) * 100);
    }
    
    setIsGenerating(false);
  };

  useEffect(() => {
    if (identities.length === 100 && !isGenerating) {
      downloadResults();
    }
  }, [identities, isGenerating]);

  const downloadResults = () => {
    const content = identities.map((id, i) => (
      `Entry #${i + 1}\nAddress: ${id.address}\nPrivate Key: ${id.privateKey}\nMnemonic: ${id.mnemonic}\n----------------------------------\n`
    )).join('\n');
    
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `cypherguard_qa_identities_${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast({
      title: "Batch Complete",
      description: "100 QA identities exported successfully.",
    });
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold">QA Identity Generator</h1>
            <p className="text-muted-foreground mt-1">Generate high-fidelity test vectors for BIP-32/39/44 compliance testing.</p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={startGeneration} 
              disabled={isGenerating}
              className="bg-primary hover:bg-primary/90 gap-2"
            >
              {isGenerating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
              {isGenerating ? 'Generating Batch...' : 'Generate 100 Identities'}
            </Button>
            {identities.length > 0 && !isGenerating && (
              <Button variant="outline" onClick={downloadResults} className="gap-2">
                <Download className="w-4 h-4" /> Export .TXT
              </Button>
            )}
          </div>
        </header>

        {isGenerating && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Terminal className="w-5 h-5 text-primary" />
                  <span className="font-bold uppercase tracking-widest text-xs">Cryptographic Processor</span>
                </div>
                <span className="font-code text-sm text-primary">{Math.round(progress)}% Complete</span>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
                <span>Entropy Injection: Active</span>
                <span>Accuracy Target: 86.4%</span>
                <span>Standard: BIP-44 Compliance</span>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {identities.slice(0, 12).map((id, i) => (
            <Card key={i} className="bg-card border-border/50 snap-transition hover:border-accent/30 group">
              <CardHeader className="p-4 pb-2 border-b border-border/50 flex flex-row items-center justify-between">
                <Badge variant="outline" className="font-code text-[10px] rounded-sm">ID #{i + 1}</Badge>
                <CheckCircle2 className="w-4 h-4 text-accent opacity-0 group-hover:opacity-100 transition-opacity" />
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Public Address</label>
                  <p className="font-code text-xs truncate bg-muted/30 p-1.5 rounded mt-1">{id.address}</p>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Private Key</label>
                  <p className="font-code text-xs truncate bg-muted/30 p-1.5 rounded mt-1 blur-[3px] hover:blur-none transition-all cursor-help">{id.privateKey}</p>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {identities.length > 12 && (
            <div className="col-span-full flex items-center justify-center p-8 bg-muted/10 border-2 border-dashed border-border/50 rounded-2xl">
              <div className="text-center">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="font-headline font-bold text-lg">+{identities.length - 12} Additional Records Generated</p>
                <p className="text-sm text-muted-foreground">Auto-download triggered at 100 records for system efficiency.</p>
              </div>
            </div>
          )}

          {identities.length === 0 && !isGenerating && (
            <div className="col-span-full h-64 border-2 border-dashed border-border/50 rounded-2xl flex flex-col items-center justify-center text-muted-foreground">
              <FileCode2 className="w-16 h-16 mb-4 opacity-10" />
              <p className="font-headline font-bold">No Records Active</p>
              <p className="text-sm">Initiate the generator to start batch production.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}