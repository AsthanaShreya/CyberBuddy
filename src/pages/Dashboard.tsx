import { useState, useEffect, useMemo } from 'react';
import { BarChart3, Shield, Fish, Syringe, Bug, TrendingUp, Clock, Eye, Activity, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { useAuth } from '@/hooks/useAuth';
import { LABEL_COLORS, type ThreatLabel } from '@/lib/config';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

interface Scan {
  id: string;
  module: string;
  label: ThreatLabel;
  confidence: number;
  details: string | null;
  created_at: string;
  input_data: Record<string, unknown> | null;
}

const moduleIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  phishing: Fish,
  ddos: Shield,
  sqli: Syringe,
  malware: Bug,
};

const moduleLabels: Record<string, string> = {
  phishing: 'Phishing',
  ddos: 'DDoS',
  sqli: 'SQL Injection',
  malware: 'Malware',
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium text-foreground mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const PieTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; name: string; payload: { color: string } }> }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium text-foreground" style={{ color: data.payload.color }}>
          {data.name}: {data.value}
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);

  useEffect(() => {
    const fetchScans = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('scans')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching scans:', error);
      } else {
        setScans((data || []) as Scan[]);
      }
      setLoading(false);
    };

    fetchScans();
  }, [user]);

  // Compute stats from real data
  const stats = useMemo(() => {
    const moduleCounts = { phishing: 0, ddos: 0, sqli: 0, malware: 0 };
    scans.forEach(scan => {
      if (scan.module in moduleCounts) {
        moduleCounts[scan.module as keyof typeof moduleCounts]++;
      }
    });
    return {
      totalScans: scans.length,
      ...moduleCounts,
    };
  }, [scans]);

  // Chart data from real scans
  const moduleChartData = useMemo(() => [
    { name: 'Phishing', scans: stats.phishing, color: 'hsl(var(--chart-1))' },
    { name: 'DDoS', scans: stats.ddos, color: 'hsl(var(--chart-2))' },
    { name: 'SQL Injection', scans: stats.sqli, color: 'hsl(var(--chart-3))' },
    { name: 'Malware', scans: stats.malware, color: 'hsl(var(--chart-4))' },
  ], [stats]);

  const threatSummaryData = useMemo(() => {
    const counts = { Safe: 0, Suspicious: 0, Malicious: 0 };
    scans.forEach(scan => {
      if (scan.label in counts) {
        counts[scan.label as keyof typeof counts]++;
      }
    });
    return [
      { name: 'Safe', value: counts.Safe, color: 'hsl(142 76% 36%)' },
      { name: 'Suspicious', value: counts.Suspicious, color: 'hsl(38 92% 50%)' },
      { name: 'Malicious', value: counts.Malicious, color: 'hsl(0 84% 60%)' },
    ];
  }, [scans]);

  // Weekly trend data from real scans
  const weeklyTrendData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayData: Record<string, { phishing: number; ddos: number; sqli: number; malware: number }> = {};
    
    days.forEach(day => {
      dayData[day] = { phishing: 0, ddos: 0, sqli: 0, malware: 0 };
    });
    
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    scans.forEach(scan => {
      const scanDate = new Date(scan.created_at);
      if (scanDate >= oneWeekAgo) {
        const dayName = days[scanDate.getDay()];
        if (scan.module in dayData[dayName]) {
          dayData[dayName][scan.module as keyof typeof dayData[typeof dayName]]++;
        }
      }
    });
    
    // Reorder starting from Monday
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
      day,
      ...dayData[day],
    }));
  }, [scans]);

  const recentScans = scans.slice(0, 5);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          <span className="text-gradient-primary">Dashboard</span>
        </h1>
        <p className="text-muted-foreground">
          Welcome back, <span className="text-foreground">{user?.email}</span>. Here's your security overview.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <Card className="cyber-card col-span-2 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Total Scans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.totalScans}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3 text-cyber-green" />
              <span className="text-cyber-green">All time</span>
            </p>
          </CardContent>
        </Card>

        {Object.entries(moduleIcons).map(([key, Icon]) => (
          <Card key={key} className="cyber-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {moduleLabels[key]}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {stats[key as keyof typeof stats]}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-8 mb-8">
        {/* Bar Chart */}
        <Card className="cyber-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <BarChart3 className="h-5 w-5 text-primary" />
              Scan Distribution by Module
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={moduleChartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }} />
                <Bar 
                  dataKey="scans" 
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                  animationDuration={1000}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="text-foreground">Threat Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={threatSummaryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  animationDuration={1000}
                >
                  {threatSummaryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-4">
              {threatSummaryData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-semibold text-foreground">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Trend Chart */}
      <Card className="cyber-card mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Activity className="h-5 w-5 text-primary" />
            Weekly Scan Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={weeklyTrendData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorPhishing" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDdos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorSqli" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorMalware" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-4))" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-4))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis 
                dataKey="day" 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                formatter={(value: string) => <span className="text-sm text-muted-foreground capitalize">{value}</span>}
              />
              <Area 
                type="monotone" 
                dataKey="phishing" 
                stroke="hsl(var(--chart-1))" 
                fillOpacity={1}
                fill="url(#colorPhishing)"
                strokeWidth={2}
                animationDuration={1500}
              />
              <Area 
                type="monotone" 
                dataKey="ddos" 
                stroke="hsl(var(--chart-2))" 
                fillOpacity={1}
                fill="url(#colorDdos)"
                strokeWidth={2}
                animationDuration={1500}
              />
              <Area 
                type="monotone" 
                dataKey="sqli" 
                stroke="hsl(var(--chart-3))" 
                fillOpacity={1}
                fill="url(#colorSqli)"
                strokeWidth={2}
                animationDuration={1500}
              />
              <Area 
                type="monotone" 
                dataKey="malware" 
                stroke="hsl(var(--chart-4))" 
                fillOpacity={1}
                fill="url(#colorMalware)"
                strokeWidth={2}
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Scans Table */}
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Clock className="h-5 w-5 text-primary" />
            Recent Scans
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentScans.length === 0 ? (
            <div className="text-center py-12">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No scans yet. Head to the Threat Scanner to run your first scan!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date/Time</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Module</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Result</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Confidence</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentScans.map((scan) => {
                    const Icon = moduleIcons[scan.module] || Shield;
                    const labelColors = LABEL_COLORS[scan.label];
                    
                    return (
                      <tr key={scan.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4">
                          <span className="text-sm text-foreground">
                            {new Date(scan.created_at).toLocaleDateString()}
                          </span>
                          <br />
                          <span className="text-xs text-muted-foreground">
                            {new Date(scan.created_at).toLocaleTimeString()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-primary" />
                            <span className="text-sm text-foreground">{moduleLabels[scan.module] || scan.module}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                            labelColors.bg,
                            labelColors.text,
                            labelColors.border
                          )}>
                            {scan.label}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className={cn('h-full rounded-full',
                                  scan.label === 'Safe' ? 'bg-cyber-green' : 
                                  scan.label === 'Malicious' ? 'bg-cyber-red' : 'bg-cyber-amber'
                                )}
                                style={{ width: `${Number(scan.confidence) * 100}%` }}
                              />
                            </div>
                            <span className="text-sm font-mono text-muted-foreground">
                              {(Number(scan.confidence) * 100).toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedScan(scan)}
                            className="gap-1"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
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
      <Dialog open={!!selectedScan} onOpenChange={() => setSelectedScan(null)}>
        <DialogContent className="cyber-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              Scan Details
            </DialogTitle>
          </DialogHeader>
          {selectedScan && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Module</p>
                  <p className="font-medium text-foreground">{moduleLabels[selectedScan.module] || selectedScan.module}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Timestamp</p>
                  <p className="font-medium text-foreground">{new Date(selectedScan.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Result</p>
                  <span className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                    LABEL_COLORS[selectedScan.label].bg,
                    LABEL_COLORS[selectedScan.label].text,
                    LABEL_COLORS[selectedScan.label].border
                  )}>
                    {selectedScan.label}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Confidence</p>
                  <p className="font-medium font-mono text-foreground">{(Number(selectedScan.confidence) * 100).toFixed(1)}%</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Analysis Details</p>
                <p className="p-3 rounded-lg bg-muted/50 border border-border text-sm text-foreground">
                  {selectedScan.details || 'No details available'}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
