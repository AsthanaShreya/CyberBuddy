import { useState } from 'react';
import { Fish, Shield, Syringe, Bug, Loader2, AlertTriangle, CheckCircle, XCircle, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { scanThreat } from '@/lib/apiClient';
import { MODULE_CONFIG, LABEL_COLORS, type ThreatScanResult, type ThreatLabel, type ThreatModule } from '@/lib/config';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface ScanResultCardProps {
  result: ThreatScanResult | null;
  loading: boolean;
  error: string | null;
}

function ScanResultCard({ result, loading, error }: ScanResultCardProps) {
  if (loading) {
    return (
      <div className="cyber-card mt-6 text-center py-12">
        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Analyzing threat data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cyber-card mt-6 border-destructive/50 bg-destructive/10">
        <div className="flex items-start gap-4">
          <AlertTriangle className="h-6 w-6 text-destructive flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-destructive">Scan Error</h4>
            <p className="text-muted-foreground mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const labelColors = LABEL_COLORS[result.label as ThreatLabel];
  const LabelIcon = result.label === 'Safe' ? CheckCircle : result.label === 'Malicious' ? XCircle : AlertTriangle;

  return (
    <div className="cyber-card mt-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-foreground">Scan Result</h4>
        <span className="text-xs text-muted-foreground font-mono">
          {new Date(result.timestamp).toLocaleString()}
        </span>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Label Badge */}
        <div className={cn(
          'flex items-center gap-3 px-6 py-4 rounded-lg border',
          labelColors.bg,
          labelColors.border
        )}>
          <LabelIcon className={cn('h-8 w-8', labelColors.text)} />
          <div>
            <div className={cn('text-2xl font-bold', labelColors.text)}>{result.label}</div>
            <div className="text-sm text-muted-foreground">Threat Status</div>
          </div>
        </div>

        {/* Confidence */}
        <div className="flex-1">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-muted-foreground">Confidence</span>
            <span className="font-mono font-semibold text-foreground">
              {(result.confidence * 100).toFixed(1)}%
            </span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div 
              className={cn('h-full rounded-full transition-all duration-500', 
                result.label === 'Safe' ? 'bg-cyber-green' : 
                result.label === 'Malicious' ? 'bg-cyber-red' : 'bg-cyber-amber'
              )}
              style={{ width: `${result.confidence * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border">
        <h5 className="text-sm font-semibold text-foreground mb-2">Analysis Details</h5>
        <p className="text-muted-foreground text-sm">{result.details}</p>
      </div>
    </div>
  );
}

export default function ThreatScannerPage() {
  const [activeTab, setActiveTab] = useState('phishing');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ThreatScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  // Form states
  const [phishingEmail, setPhishingEmail] = useState('');
  const [phishingUrl, setPhishingUrl] = useState('');
  const [ddosTraffic, setDdosTraffic] = useState('');
  const [ddosFile, setDdosFile] = useState<File | null>(null);
  const [sqliUrl, setSqliUrl] = useState('');
  const [sqliRequest, setSqliRequest] = useState('');
  const [malwareFileName, setMalwareFileName] = useState('');
  const [malwareFile, setMalwareFile] = useState<File | null>(null);

  const saveScanToDatabase = async (module: ThreatModule, scanResult: ThreatScanResult, inputData: object) => {
    if (!user) return;
    
    try {
      const { error: dbError } = await supabase.from('scans').insert([{
        user_id: user.id,
        module,
        label: scanResult.label,
        confidence: scanResult.confidence,
        details: scanResult.details,
        input_data: JSON.parse(JSON.stringify(inputData)),
      }]);
      
      if (dbError) {
        console.error('Failed to save scan:', dbError);
      }
    } catch (err) {
      console.error('Error saving scan to database:', err);
    }
  };

  const handleScan = async (module: ThreatModule, data: object) => {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const scanResult = await scanThreat(module, data);
      setResult(scanResult);
      
      // Save to database
      await saveScanToDatabase(module, scanResult, data);
      
      toast({
        title: 'Scan Complete',
        description: `Threat analysis completed for ${MODULE_CONFIG[module].name}`,
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Scan failed. The API may not be configured yet.';
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Scan Failed',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">
          <span className="text-gradient-primary">Threat Scanner</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Submit suspicious data for AI-powered analysis. Choose from four specialized detection modules:
          Phishing, DDoS/Intrusion, SQL Injection, and Malware.
        </p>
      </div>

      {/* Scanner Tabs */}
      <div className="max-w-4xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto gap-2 bg-transparent p-0">
            <TabsTrigger 
              value="phishing" 
              className="cyber-card flex-col gap-2 py-4 data-[state=active]:border-primary data-[state=active]:glow-cyan"
            >
              <Fish className="h-6 w-6" />
              <span className="text-sm">Phishing</span>
            </TabsTrigger>
            <TabsTrigger 
              value="ddos" 
              className="cyber-card flex-col gap-2 py-4 data-[state=active]:border-primary data-[state=active]:glow-cyan"
            >
              <Shield className="h-6 w-6" />
              <span className="text-sm">DDoS</span>
            </TabsTrigger>
            <TabsTrigger 
              value="sqli" 
              className="cyber-card flex-col gap-2 py-4 data-[state=active]:border-primary data-[state=active]:glow-cyan"
            >
              <Syringe className="h-6 w-6" />
              <span className="text-sm">SQL Injection</span>
            </TabsTrigger>
            <TabsTrigger 
              value="malware" 
              className="cyber-card flex-col gap-2 py-4 data-[state=active]:border-primary data-[state=active]:glow-cyan"
            >
              <Bug className="h-6 w-6" />
              <span className="text-sm">Malware</span>
            </TabsTrigger>
          </TabsList>

          {/* Phishing Scanner */}
          <TabsContent value="phishing" className="mt-8">
            <div className="cyber-card">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                <Fish className="h-5 w-5 text-primary" />
                {MODULE_CONFIG.phishing.name}
              </h3>
              <p className="text-muted-foreground mb-6">{MODULE_CONFIG.phishing.description}</p>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="phishing-email">Email Body / Message</Label>
                  <Textarea
                    id="phishing-email"
                    placeholder="Paste the suspicious email content here..."
                    value={phishingEmail}
                    onChange={(e) => setPhishingEmail(e.target.value)}
                    rows={6}
                    className="mt-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="phishing-url">Suspicious URL (optional)</Label>
                  <Input
                    id="phishing-url"
                    type="text"
                    placeholder="https://example.com/suspicious-link"
                    value={phishingUrl}
                    onChange={(e) => setPhishingUrl(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <Button 
                  onClick={() => handleScan('phishing', { emailBody: phishingEmail, url: phishingUrl })}
                  disabled={loading || (!phishingEmail && !phishingUrl)}
                  className="w-full sm:w-auto glow-cyan"
                >
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Scan for Phishing
                </Button>
              </div>
            </div>
            <ScanResultCard result={activeTab === 'phishing' ? result : null} loading={loading && activeTab === 'phishing'} error={activeTab === 'phishing' ? error : null} />
          </TabsContent>

          {/* DDoS Scanner */}
          <TabsContent value="ddos" className="mt-8">
            <div className="cyber-card">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                <Shield className="h-5 w-5 text-primary" />
                {MODULE_CONFIG.ddos.name}
              </h3>
              <p className="text-muted-foreground mb-6">{MODULE_CONFIG.ddos.description}</p>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="ddos-traffic">Traffic Statistics / Log Data</Label>
                  <Textarea
                    id="ddos-traffic"
                    placeholder="Paste network traffic data or statistics here..."
                    value={ddosTraffic}
                    onChange={(e) => setDdosTraffic(e.target.value)}
                    rows={6}
                    className="mt-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <Label>Or Upload Log File (.csv, .log)</Label>
                  <div className="mt-2 flex items-center gap-4">
                    <label className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg cursor-pointer hover:bg-muted transition-colors">
                      <Upload className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{ddosFile ? ddosFile.name : 'Choose file'}</span>
                      <input
                        type="file"
                        accept=".csv,.log,.txt"
                        className="hidden"
                        onChange={(e) => setDdosFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    {ddosFile && (
                      <Button variant="ghost" size="sm" onClick={() => setDdosFile(null)}>
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
                <Button 
                  onClick={() => handleScan('ddos', { trafficData: ddosTraffic, logFile: ddosFile || undefined })}
                  disabled={loading || (!ddosTraffic && !ddosFile)}
                  className="w-full sm:w-auto glow-cyan"
                >
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Scan for DDoS / Intrusion
                </Button>
              </div>
            </div>
            <ScanResultCard result={activeTab === 'ddos' ? result : null} loading={loading && activeTab === 'ddos'} error={activeTab === 'ddos' ? error : null} />
          </TabsContent>

          {/* SQL Injection Scanner */}
          <TabsContent value="sqli" className="mt-8">
            <div className="cyber-card">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                <Syringe className="h-5 w-5 text-primary" />
                {MODULE_CONFIG.sqli.name}
              </h3>
              <p className="text-muted-foreground mb-6">{MODULE_CONFIG.sqli.description}</p>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="sqli-url">URL to Test</Label>
                  <Input
                    id="sqli-url"
                    type="text"
                    placeholder="https://example.com/page?id=1"
                    value={sqliUrl}
                    onChange={(e) => setSqliUrl(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="sqli-request">HTTP Request String (optional)</Label>
                  <Textarea
                    id="sqli-request"
                    placeholder="GET /page?id=1' OR '1'='1 HTTP/1.1..."
                    value={sqliRequest}
                    onChange={(e) => setSqliRequest(e.target.value)}
                    rows={4}
                    className="mt-2 font-mono text-sm"
                  />
                </div>
                <Button 
                  onClick={() => handleScan('sqli', { url: sqliUrl, requestString: sqliRequest })}
                  disabled={loading || (!sqliUrl && !sqliRequest)}
                  className="w-full sm:w-auto glow-cyan"
                >
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Scan for SQL Injection
                </Button>
              </div>
            </div>
            <ScanResultCard result={activeTab === 'sqli' ? result : null} loading={loading && activeTab === 'sqli'} error={activeTab === 'sqli' ? error : null} />
          </TabsContent>

          {/* Malware Scanner */}
          <TabsContent value="malware" className="mt-8">
            <div className="cyber-card">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                <Bug className="h-5 w-5 text-primary" />
                {MODULE_CONFIG.malware.name}
              </h3>
              <p className="text-muted-foreground mb-6">{MODULE_CONFIG.malware.description}</p>

              <div className="space-y-4">
                <div>
                  <Label>Upload Suspicious File</Label>
                  <div className="mt-2 border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                    <label className="cursor-pointer">
                      <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-foreground font-medium">
                        {malwareFile ? malwareFile.name : 'Click to upload or drag and drop'}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Any file type accepted (for demonstration)
                      </p>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setMalwareFile(file);
                            setMalwareFileName(file.name);
                          }
                        }}
                      />
                    </label>
                  </div>
                  {malwareFile && (
                    <div className="mt-2 flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm text-foreground">{malwareFile.name}</span>
                      <Button variant="ghost" size="sm" onClick={() => { setMalwareFile(null); setMalwareFileName(''); }}>
                        Remove
                      </Button>
                    </div>
                  )}
                </div>
                <Button 
                  onClick={() => handleScan('malware', { fileName: malwareFileName, fileContent: 'placeholder' })}
                  disabled={loading || !malwareFile}
                  className="w-full sm:w-auto glow-cyan"
                >
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Scan for Malware
                </Button>
              </div>
            </div>
            <ScanResultCard result={activeTab === 'malware' ? result : null} loading={loading && activeTab === 'malware'} error={activeTab === 'malware' ? error : null} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
