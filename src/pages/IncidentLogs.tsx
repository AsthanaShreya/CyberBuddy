import { useState, useEffect } from 'react';
import { Database, Link2, ExternalLink, Clock, CheckCircle, Loader2, Eye, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { logIncidentToBlockchain } from '@/lib/apiClient';
import { LABEL_COLORS, type ThreatLabel } from '@/lib/config';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Incident {
  id: string;
  created_at: string;
  module: string;
  label: string;
  confidence: number;
  details: string | null;
  input_data: any;
  ipfsCid: string | null;
  blockchainTxHash: string | null;
  status: 'Confirmed' | 'Pending';
}

const moduleLabels: Record<string, string> = {
  phishing: 'Phishing',
  ddos: 'DDoS',
  sqli: 'SQL Injection',
  malware: 'Malware',
};

export default function IncidentLogsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [loggingId, setLoggingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (user) fetchIncidents();
  }, [user]);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('scans')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mapped: Incident[] = (data || []).map((scan) => ({
        id: scan.id,
        created_at: scan.created_at,
        module: scan.module,
        label: scan.label,
        confidence: scan.confidence,
        details: scan.details,
        input_data: scan.input_data,
        ipfsCid: null,
        blockchainTxHash: null,
        status: 'Pending' as const,
      }));
      setIncidents(mapped);
    } catch (err) {
      console.error('Failed to fetch incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogToBlockchain = async (incident: Incident) => {
    setLoggingId(incident.id);
    try {
      const result = await logIncidentToBlockchain({
        scanResult: {
          label: incident.label as ThreatLabel,
          confidence: incident.confidence,
          details: incident.details || '',
          timestamp: incident.created_at,
          module: incident.module as any,
        },
        userId: user?.id || 'unknown',
      });

      if (result.success) {
        setIncidents(prev => prev.map(inc =>
          inc.id === incident.id
            ? { ...inc, ipfsCid: result.ipfsCid!, blockchainTxHash: result.blockchainTxHash!, status: 'Confirmed' as const }
            : inc
        ));
        toast({ title: 'Incident Logged', description: result.message });
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to log incident';
      toast({ variant: 'destructive', title: 'Logging Failed', description: msg });
    } finally {
      setLoggingId(null);
    }
  };

  const getLabelColors = (label: string) => {
    return LABEL_COLORS[label as ThreatLabel] || LABEL_COLORS['Suspicious'];
  };

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          <span className="text-gradient-primary">Incident Logs</span>
        </h1>
        <p className="text-muted-foreground">
          View and manage security incidents logged to IPFS and blockchain for immutable verification.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent/10 border border-accent/30 text-accent text-sm">
          <Database className="h-4 w-4" />
          IPFS + Blockchain integration (Testnet Placeholder)
        </div>
      </div>

      {/* Incidents Table */}
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Clock className="h-5 w-5 text-primary" />
            Logged Incidents ({incidents.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : incidents.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No scan results yet. Run a scan from the Threat Scanner to see incidents here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date/Time</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Module</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Threat</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">IPFS CID</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Blockchain Tx</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((incident) => {
                    const labelColors = getLabelColors(incident.label);
                    return (
                      <tr key={incident.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4">
                          <span className="text-sm text-foreground">
                            {new Date(incident.created_at).toLocaleDateString()}
                          </span>
                          <br />
                          <span className="text-xs text-muted-foreground">
                            {new Date(incident.created_at).toLocaleTimeString()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-foreground">{moduleLabels[incident.module] || incident.module}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                            labelColors.bg, labelColors.text, labelColors.border
                          )}>
                            {incident.label}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {incident.ipfsCid ? (
                            <a href={`https://ipfs.io/ipfs/${incident.ipfsCid}`} target="_blank" rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-mono">
                              {incident.ipfsCid.slice(0, 10)}...<ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not logged</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {incident.blockchainTxHash ? (
                            <a href={`https://etherscan.io/tx/${incident.blockchainTxHash}`} target="_blank" rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-mono">
                              {incident.blockchainTxHash.slice(0, 10)}...<ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not logged</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={cn(
                            'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
                            incident.status === 'Confirmed'
                              ? 'bg-cyber-green/10 text-cyber-green border border-cyber-green/30'
                              : 'bg-cyber-amber/10 text-cyber-amber border border-cyber-amber/30'
                          )}>
                            {incident.status === 'Confirmed' && <CheckCircle className="h-3 w-3" />}
                            {incident.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setSelectedIncident(incident)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            {incident.status === 'Pending' && (
                              <Button size="sm" onClick={() => handleLogToBlockchain(incident)} disabled={loggingId === incident.id} className="gap-1">
                                {loggingId === incident.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                                Log
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={!!selectedIncident} onOpenChange={() => setSelectedIncident(null)}>
        <DialogContent className="cyber-card border-border max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <Database className="h-5 w-5 text-primary" />
              Incident Details
            </DialogTitle>
          </DialogHeader>
          {selectedIncident && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Module</p>
                  <p className="font-medium text-foreground">{moduleLabels[selectedIncident.module] || selectedIncident.module}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Timestamp</p>
                  <p className="font-medium text-foreground">{new Date(selectedIncident.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Result</p>
                  <span className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                    getLabelColors(selectedIncident.label).bg,
                    getLabelColors(selectedIncident.label).text,
                    getLabelColors(selectedIncident.label).border
                  )}>
                    {selectedIncident.label}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Confidence</p>
                  <p className="font-medium font-mono text-foreground">{(selectedIncident.confidence * 100).toFixed(1)}%</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">AI Analysis</p>
                <p className="p-3 rounded-lg bg-muted/50 border border-border text-sm text-foreground">
                  {selectedIncident.details || 'No details available.'}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">IPFS CID</p>
                  {selectedIncident.ipfsCid ? (
                    <div className="p-3 rounded-lg bg-muted/50 border border-border font-mono text-xs break-all text-foreground">
                      {selectedIncident.ipfsCid}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Not yet logged to IPFS</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Blockchain Transaction Hash</p>
                  {selectedIncident.blockchainTxHash ? (
                    <div className="p-3 rounded-lg bg-muted/50 border border-border font-mono text-xs break-all text-foreground">
                      {selectedIncident.blockchainTxHash}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Not yet logged to blockchain</p>
                  )}
                </div>
              </div>

              {selectedIncident.status === 'Pending' && (
                <Button
                  onClick={() => { handleLogToBlockchain(selectedIncident); setSelectedIncident(null); }}
                  className="w-full glow-cyan"
                >
                  <Link2 className="mr-2 h-4 w-4" />
                  Log to IPFS & Blockchain
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
