"use client"

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Search, 
  AlertTriangle, 
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';
import { analyzeTransactionRisk, type TransactionRiskAnalyzerOutput } from '@/ai/flows/transaction-risk-analyzer';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function TransactionInsight() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TransactionRiskAnalyzerOutput | null>(null);
  const [formData, setFormData] = useState({
    recipientAddress: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    amount: '1.5',
    currency: 'ETH',
    network: 'Ethereum Mainnet',
    contractData: '0xa9059cbb0000000000000000000000003f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be0000000000000000000000000000000000000000000000000de0b6b3a7640000'
  });

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const analysis = await analyzeTransactionRisk({
        senderAddress: '0x4F...7D2',
        recipientAddress: formData.recipientAddress,
        amount: formData.amount,
        currency: formData.currency,
        network: formData.network,
        contractData: formData.contractData,
        knownThreatDatabase: ['0xdeadbeef...', '0x742d35Cc6634C0532925a3b844Bc454e4438f44e']
      });
      setResult(analysis);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const riskColorMap = {
    none: 'bg-green-500/10 text-green-500 border-green-500/20',
    low: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    high: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    critical: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  return (
    <AppLayout>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
        <div className="space-y-6">
          <Card className="bg-card border-border/50">
            <CardHeader>
              <CardTitle className="font-headline">Simulation Gateway</CardTitle>
              <CardDescription>
                CypherGuard AI simulates the transaction to detect drainers, front-running, and malicious signatures.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Recipient Address / Contract</label>
                <Input 
                  value={formData.recipientAddress} 
                  onChange={(e) => setFormData({...formData, recipientAddress: e.target.value})}
                  className="bg-muted/30 border-border/50 font-code"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Amount</label>
                  <Input 
                    value={formData.amount} 
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    className="bg-muted/30 border-border/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Asset</label>
                  <Input 
                    value={formData.currency} 
                    onChange={(e) => setFormData({...formData, currency: e.target.value})}
                    className="bg-muted/30 border-border/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Calldata (Hex)</label>
                <Textarea 
                  value={formData.contractData} 
                  onChange={(e) => setFormData({...formData, contractData: e.target.value})}
                  className="bg-muted/30 border-border/50 h-32 font-code text-xs"
                />
              </div>
              <Button 
                onClick={handleAnalyze} 
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-headline h-12 text-lg"
              >
                {loading ? 'Simulating Engine...' : 'Run Security Analysis'}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {!result && !loading && (
            <div className="h-full border-2 border-dashed border-border/50 rounded-2xl flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <ShieldCheck className="w-16 h-16 mb-4 opacity-20" />
              <h3 className="text-xl font-headline font-bold">Analysis Pending</h3>
              <p className="max-w-xs mt-2">Enter transaction details to initiate CypherGuard security simulation.</p>
            </div>
          )}

          {loading && (
            <Card className="bg-card border-border/50 animate-pulse">
              <CardContent className="p-12 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="font-headline font-bold text-lg">Querying Security Nodes...</p>
                <Progress value={45} className="w-full h-1" />
              </CardContent>
            </Card>
          )}

          {result && (
            <div className="space-y-6 animate-in slide-in-from-right-10 duration-500">
              <Card className="bg-card border-border/50 overflow-hidden">
                <div className={cn("h-2 w-full", result.riskLevel === 'none' ? 'bg-green-500' : 'bg-red-500')} />
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="font-headline flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-primary" /> Risk Assessment
                    </CardTitle>
                    <CardDescription>AI-generated security verdict</CardDescription>
                  </div>
                  <Badge className={cn("px-4 py-1.5 uppercase font-bold text-xs border", riskColorMap[result.riskLevel])}>
                    {result.riskLevel} Risk
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 bg-muted/30 rounded-xl border border-border/50 italic text-sm">
                    "{result.summary}"
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-accent" /> Identified Threats
                    </h4>
                    <div className="space-y-2">
                      {result.potentialThreats.map((threat, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-red-500/5 rounded-lg border border-red-500/10">
                          <ChevronRight className="w-4 h-4 text-red-500" />
                          <span className="text-xs font-medium">{threat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-primary" /> Recommendations
                    </h4>
                    <div className="space-y-2">
                      {result.recommendations.map((rec, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-primary/5 rounded-lg border border-primary/10">
                          <Info className="w-4 h-4 text-primary" />
                          <span className="text-xs font-medium">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {result.maliciousSignatureDetected && (
                    <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                        <div>
                          <p className="font-bold text-red-500 text-sm">Malicious Signature Detected</p>
                          <p className="text-[10px] text-red-400 opacity-80 uppercase tracking-widest font-bold">CRITICAL WARNING</p>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-red-500" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
