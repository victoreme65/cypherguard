"use client"

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ShieldCheck, 
  Activity, 
  Settings2, 
  Users, 
  Globe, 
  Server,
  Terminal,
  Database
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const auditLogs = [
  { event: 'Chain Switch', user: 'Admin-01', timestamp: '2 mins ago', status: 'Success' },
  { event: 'Entropy Refresh', user: 'System', timestamp: '15 mins ago', status: 'Success' },
  { event: 'Policy Update', user: 'Admin-02', timestamp: '1 hour ago', status: 'Pending' },
  { event: 'Key Rotation', user: 'System', timestamp: '4 hours ago', status: 'Success' },
];

const complianceData = [
  { name: 'BIP-39', value: 100 },
  { name: 'BIP-44', value: 98 },
  { name: 'EIP-1559', value: 100 },
  { name: 'SLIP-0010', value: 85 },
];

export default function InstitutionalPortal() {
  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Active Nodes', value: '24', icon: Server, color: 'text-primary' },
            { label: 'Total TVL Locked', value: '$1.2B', icon: Database, color: 'text-accent' },
            { label: 'System Uptime', value: '99.99%', icon: Activity, color: 'text-green-500' },
            { label: 'Global Users', value: '154k', icon: Users, color: 'text-blue-500' },
          ].map((stat, i) => (
            <Card key={i} className="bg-card border-border/50">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">{stat.label}</p>
                  <h3 className="text-2xl font-headline font-bold mt-1">{stat.value}</h3>
                </div>
                <div className={cn("p-3 bg-muted/50 rounded-xl", stat.color)}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-8 bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline">System Audit Logs</CardTitle>
                <CardDescription>Real-time anonymous compliance telemetry</CardDescription>
              </div>
              <Button variant="ghost" size="icon">
                <Settings2 className="w-5 h-5" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLogs.map((log, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-muted/20 border border-border/30 rounded-xl hover:border-primary/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                        <Terminal className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{log.event}</p>
                        <p className="text-xs text-muted-foreground font-code">Actor: {log.user}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium">{log.timestamp}</p>
                      <Badge variant="outline" className={cn(
                        "text-[10px] mt-1",
                        log.status === 'Success' ? 'text-green-500 border-green-500/20 bg-green-500/5' : 'text-yellow-500 border-yellow-500/20 bg-yellow-500/5'
                      )}>
                        {log.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 bg-card border-border/50">
            <CardHeader>
              <CardTitle className="font-headline">Compliance Benchmark</CardTitle>
              <CardDescription>Protocol standard adherence</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] pt-4">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={complianceData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
                    <Tooltip 
                       contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                       cursor={{ fill: 'transparent' }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                      {complianceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--accent))'} />
                      ))}
                    </Bar>
                  </BarChart>
               </ResponsiveContainer>
               <div className="mt-4 p-4 bg-primary/10 rounded-xl border border-primary/20 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-xs leading-relaxed">
                    System is currently operating within <span className="font-bold text-primary">Enterprise Compliance Phase II</span>. All key generations are being audited for BIP-39 consistency.
                  </p>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
