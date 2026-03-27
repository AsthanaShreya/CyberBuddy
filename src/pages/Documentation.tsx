import { Book, Code, Terminal, Settings, FileCode, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const sections = [
  {
    id: 'overview',
    title: 'Overview of CyberBuddy',
    icon: Book,
    content: `CyberBuddy is an AI-powered cyber threat detection and decentralized incident reporting platform. 
    It combines advanced machine learning models with blockchain technology to provide comprehensive security analysis 
    and immutable incident logging.

    The platform supports four main threat detection modules:
    • Phishing Detection - Analyzes emails and URLs for phishing attempts
    • DDoS/Intrusion Detection - Monitors network traffic for attack patterns
    • SQL Injection Detection - Scans URLs and requests for injection vulnerabilities
    • Malware Detection - Analyzes files for malicious signatures`,
  },
  {
    id: 'modules',
    title: 'Threat Modules Explained',
    icon: Zap,
    content: `Each threat detection module uses specialized machine learning models trained on large datasets:

    **Phishing Scanner**
    Uses NLP models to analyze email content, URL patterns, and sender information to detect phishing attempts.
    Input: Email body text, suspicious URLs
    
    **DDoS/Intrusion Scanner**
    Analyzes network traffic patterns, packet distributions, and connection behaviors to identify DDoS attacks.
    Input: Network logs, traffic statistics
    
    **SQL Injection Scanner**
    Examines URL parameters and HTTP requests for SQL injection patterns and payloads.
    Input: URLs, HTTP request strings
    
    **Malware Scanner**
    Uses signature-based and behavioral analysis to detect malware in uploaded files.
    Input: Suspicious files`,
  },
  {
    id: 'usage',
    title: 'How to Use the Scanner',
    icon: Terminal,
    content: `1. **Sign up or log in** to your CyberBuddy account
    
    2. **Navigate to Threat Scanner** from the navigation menu
    
    3. **Select a module** by clicking on the appropriate tab:
       - Phishing for emails/URLs
       - DDoS for network traffic
       - SQL Injection for web requests
       - Malware for files
    
    4. **Enter your data** in the provided input fields
    
    5. **Click "Scan"** to submit for analysis
    
    6. **Review results** showing:
       - Threat label (Safe/Suspicious/Malicious)
       - Confidence score (0-100%)
       - Detailed analysis explanation
    
    7. **Optionally log incidents** to IPFS and blockchain for permanent verification`,
  },
  {
    id: 'api-models',
    title: 'About AI Models',
    icon: FileCode,
    content: `CyberBuddy integrates with external Python ML services for threat detection:

    **Phishing Model**
    - Based on transformer architecture (BERT/RoBERTa)
    - Trained on phishing email datasets
    - Features: URL analysis, text classification, sender verification
    
    **DDoS Model**
    - Uses Random Forest and Deep Learning ensemble
    - Trained on network intrusion datasets (NSL-KDD, CICIDS)
    - Features: Packet analysis, flow statistics, anomaly detection
    
    **SQL Injection Model**
    - Rule-based + ML hybrid approach
    - Trained on web attack datasets
    - Features: Pattern matching, payload analysis
    
    **Malware Model**
    - Static and dynamic analysis combined
    - Trained on malware signature databases
    - Features: File hashing, behavior analysis, signature matching`,
  },
];

const apiDocs = {
  endpoints: [
    {
      method: 'POST',
      path: '/api/scan/phishing',
      description: 'Scan email/URL for phishing',
      request: `{
  "emailBody": "Dear user, your account...",
  "url": "https://suspicious-link.com"
}`,
      response: `{
  "label": "Malicious",
  "confidence": 0.94,
  "details": "Detected phishing patterns...",
  "timestamp": "2024-01-15T10:30:00Z",
  "module": "phishing"
}`,
    },
    {
      method: 'POST',
      path: '/api/scan/ddos',
      description: 'Analyze network traffic for DDoS',
      request: `{
  "trafficData": "192.168.1.1,80,TCP,..."
}`,
      response: `{
  "label": "Safe",
  "confidence": 0.87,
  "details": "No DDoS indicators detected",
  "timestamp": "2024-01-15T09:15:00Z",
  "module": "ddos"
}`,
    },
    {
      method: 'POST',
      path: '/api/scan/sqli',
      description: 'Check URL for SQL injection',
      request: `{
  "url": "https://example.com/page?id=1",
  "requestString": "GET /page?id=1' OR '1'='1"
}`,
      response: `{
  "label": "Suspicious",
  "confidence": 0.72,
  "details": "SQL injection attempt detected",
  "timestamp": "2024-01-14T16:45:00Z",
  "module": "sqli"
}`,
    },
    {
      method: 'POST',
      path: '/api/scan/malware',
      description: 'Scan file for malware',
      request: `{
  "fileName": "suspicious.exe",
  "fileContent": "base64_encoded_content"
}`,
      response: `{
  "label": "Malicious",
  "confidence": 0.98,
  "details": "Known malware signature detected",
  "timestamp": "2024-01-14T14:20:00Z",
  "module": "malware"
}`,
    },
  ],
  envVars: [
    { name: 'PHISHING_API_URL', description: 'Base URL for your Phishing detection API' },
    { name: 'PHISHING_API_KEY', description: 'API key for Phishing detection service' },
    { name: 'DDOS_API_URL', description: 'Base URL for your DDoS detection API' },
    { name: 'DDOS_API_KEY', description: 'API key for DDoS detection service' },
    { name: 'SQLI_API_URL', description: 'Base URL for your SQL Injection detection API' },
    { name: 'SQLI_API_KEY', description: 'API key for SQL Injection service' },
    { name: 'MALWARE_API_URL', description: 'Base URL for your Malware detection API' },
    { name: 'MALWARE_API_KEY', description: 'API key for Malware detection service' },
  ],
};

export default function DocumentationPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-4">
          <span className="text-gradient-primary">Documentation</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Learn how to use CyberBuddy, understand our threat detection modules, and configure your own ML APIs.
        </p>
      </div>

      {/* Main Sections */}
      <div className="space-y-8 mb-16">
        {sections.map((section) => (
          <Card key={section.id} className="cyber-card" id={section.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <section.icon className="h-5 w-5 text-primary" />
                {section.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none">
                {section.content.split('\n').map((paragraph, idx) => (
                  <p key={idx} className="text-muted-foreground whitespace-pre-wrap mb-2">
                    {paragraph}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* For Developers Section */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
          <Code className="h-7 w-7 text-primary" />
          <span className="text-gradient-secondary">For Developers</span>
        </h2>
      </div>

      {/* Environment Variables */}
      <Card className="cyber-card mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Settings className="h-5 w-5 text-primary" />
            Configuring External ML APIs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-6">
            CyberBuddy connects to your external Python ML services via API. Configure these secrets in your Lovable Cloud backend:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-4 font-medium text-muted-foreground">Secret Name</th>
                  <th className="text-left py-2 px-4 font-medium text-muted-foreground">Description</th>
                </tr>
              </thead>
              <tbody>
                {apiDocs.envVars.map((env) => (
                  <tr key={env.name} className="border-b border-border/50">
                    <td className="py-3 px-4">
                      <code className="px-2 py-1 rounded bg-muted text-primary font-mono text-xs">
                        {env.name}
                      </code>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{env.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* API Endpoints */}
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Terminal className="h-5 w-5 text-primary" />
            API Endpoints Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {apiDocs.endpoints.map((endpoint) => (
              <div key={endpoint.path} className="border-b border-border/50 pb-6 last:border-0 last:pb-0">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-2 py-1 rounded bg-cyber-green/20 text-cyber-green text-xs font-mono font-bold">
                    {endpoint.method}
                  </span>
                  <code className="text-primary font-mono">{endpoint.path}</code>
                </div>
                <p className="text-muted-foreground text-sm mb-4">{endpoint.description}</p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Request Body</p>
                    <pre className="p-3 rounded-lg bg-muted/50 border border-border text-xs overflow-x-auto">
                      <code className="text-foreground">{endpoint.request}</code>
                    </pre>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Response</p>
                    <pre className="p-3 rounded-lg bg-muted/50 border border-border text-xs overflow-x-auto">
                      <code className="text-foreground">{endpoint.response}</code>
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
