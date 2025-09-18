import { useState, useEffect } from 'react';
import { Activity, Server, Database, Cpu, HardDrive, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SystemHealthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SystemMetric {
  id: string;
  name: string;
  status: 'online' | 'warning' | 'offline';
  responseTime: number;
  uptime: number;
  lastChecked: string;
}

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  status: 'good' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
}

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  service: string;
  message: string;
}

const systemServices: SystemMetric[] = [
  {
    id: 'api',
    name: 'API Gateway',
    status: 'online',
    responseTime: 145,
    uptime: 99.9,
    lastChecked: '2024-01-15 14:35:20'
  },
  {
    id: 'database',
    name: 'Primary Database',
    status: 'online',
    responseTime: 23,
    uptime: 99.8,
    lastChecked: '2024-01-15 14:35:18'
  },
  {
    id: 'ml-fraud',
    name: 'ML Fraud Engine',
    status: 'warning',
    responseTime: 890,
    uptime: 98.5,
    lastChecked: '2024-01-15 14:35:15'
  },
  {
    id: 'ml-risk',
    name: 'Risk Assessment Model',
    status: 'online',
    responseTime: 234,
    uptime: 99.7,
    lastChecked: '2024-01-15 14:35:22'
  },
  {
    id: 'notification',
    name: 'Notification Service',
    status: 'online',
    responseTime: 67,
    uptime: 99.9,
    lastChecked: '2024-01-15 14:35:19'
  },
  {
    id: 'backup',
    name: 'Backup System',
    status: 'offline',
    responseTime: 0,
    uptime: 95.2,
    lastChecked: '2024-01-15 14:30:00'
  }
];

const performanceMetrics: PerformanceMetric[] = [
  { name: 'CPU Usage', value: 67, unit: '%', status: 'warning', trend: 'up' },
  { name: 'Memory Usage', value: 45, unit: '%', status: 'good', trend: 'stable' },
  { name: 'Storage Usage', value: 78, unit: '%', status: 'warning', trend: 'up' },
  { name: 'Network I/O', value: 234, unit: 'MB/s', status: 'good', trend: 'down' },
  { name: 'API Response Time', value: 145, unit: 'ms', status: 'good', trend: 'stable' },
  { name: 'Throughput', value: 1250, unit: 'req/min', status: 'good', trend: 'stable' },
  { name: 'Error Rate', value: 0.2, unit: '%', status: 'good', trend: 'down' },
  { name: 'Active Connections', value: 342, unit: 'connections', status: 'good', trend: 'stable' }
];

const systemLogs: LogEntry[] = [
  {
    id: '1',
    timestamp: '2024-01-15 14:35:20',
    level: 'error',
    service: 'Backup System',
    message: 'Backup service connection timeout - service unavailable'
  },
  {
    id: '2',
    timestamp: '2024-01-15 14:34:45',
    level: 'warning',
    service: 'ML Fraud Engine',
    message: 'High response time detected - processing queue backlog'
  },
  {
    id: '3',
    timestamp: '2024-01-15 14:33:12',
    level: 'info',
    service: 'API Gateway',
    message: 'Rate limiting applied to client 192.168.1.105'
  },
  {
    id: '4',
    timestamp: '2024-01-15 14:32:55',
    level: 'info',
    service: 'Database',
    message: 'Query optimization completed - 15% performance improvement'
  },
  {
    id: '5',
    timestamp: '2024-01-15 14:31:30',
    level: 'warning',
    service: 'Risk Assessment',
    message: 'Model accuracy below threshold - retraining scheduled'
  }
];

const alerts = [
  {
    id: '1',
    type: 'critical',
    service: 'Backup System',
    message: 'Service offline for 5 minutes',
    timestamp: '2024-01-15 14:30:00'
  },
  {
    id: '2',
    type: 'warning',
    service: 'ML Fraud Engine',
    message: 'Response time exceeding SLA threshold',
    timestamp: '2024-01-15 14:28:15'
  },
  {
    id: '3',
    type: 'info',
    service: 'Database',
    message: 'Scheduled maintenance in 2 hours',
    timestamp: '2024-01-15 14:25:00'
  }
];

export function SystemHealthModal({ open, onOpenChange }: SystemHealthModalProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'default';
      case 'warning': return 'secondary';
      case 'offline': return 'destructive';
      default: return 'default';
    }
  };

  const getPerformanceColor = (status: string) => {
    switch (status) {
      case 'good': return 'default';
      case 'warning': return 'secondary';
      case 'critical': return 'destructive';
      default: return 'default';
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'info': return 'default';
      case 'warning': return 'secondary';
      case 'error': return 'destructive';
      default: return 'default';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <XCircle className="w-4 h-4 text-destructive" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'info': return <CheckCircle className="w-4 h-4 text-primary" />;
      default: return <CheckCircle className="w-4 h-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            System Health Dashboard
          </DialogTitle>
          <DialogDescription>
            Real-time system monitoring and performance metrics
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Real-time Status */}
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <h3 className="font-medium">System Status</h3>
              <p className="text-sm text-muted-foreground">Last updated: {currentTime.toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Real-time Monitoring Active</span>
            </div>
          </div>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="logs">System Logs</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* Service Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Server className="w-4 h-4" />
                    Service Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {systemServices.map((service) => (
                      <div key={service.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium">{service.name}</h4>
                          <Badge variant={getStatusColor(service.status)}>
                            {service.status}
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Response Time:</span>
                            <span>{service.responseTime}ms</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Uptime:</span>
                            <span>{service.uptime}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Last Check:</span>
                            <span className="text-xs">{service.lastChecked}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Active Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Active Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {alerts.map((alert) => (
                      <div key={alert.id} className="flex items-start gap-3 p-3 border rounded-lg">
                        {getAlertIcon(alert.type)}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{alert.service}</h4>
                            <span className="text-xs text-muted-foreground">{alert.timestamp}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {performanceMetrics.map((metric) => (
                  <Card key={metric.name}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{metric.name}</h4>
                        <Badge variant={getPerformanceColor(metric.status)}>
                          {metric.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          {metric.name.includes('Usage') ? (
                            <Progress value={metric.value} className="h-2" />
                          ) : (
                            <div className="text-2xl font-bold">
                              {metric.value} {metric.unit}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">
                            {metric.value}{metric.unit}
                          </div>
                          <div className={`text-xs ${
                            metric.trend === 'up' ? 'text-red-500' : 
                            metric.trend === 'down' ? 'text-green-500' : 'text-muted-foreground'
                          }`}>
                            {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'} {metric.trend}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Resource Utilization */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    Resource Utilization
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <Cpu className="w-8 h-8 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold">67%</div>
                      <div className="text-sm text-muted-foreground">CPU Usage</div>
                      <Progress value={67} className="mt-2" />
                    </div>
                    <div className="text-center">
                      <HardDrive className="w-8 h-8 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold">45%</div>
                      <div className="text-sm text-muted-foreground">Memory Usage</div>
                      <Progress value={45} className="mt-2" />
                    </div>
                    <div className="text-center">
                      <Database className="w-8 h-8 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold">78%</div>
                      <div className="text-sm text-muted-foreground">Storage Usage</div>
                      <Progress value={78} className="mt-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    System Logs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {systemLogs.map((log) => (
                        <div key={log.id} className="flex items-start gap-3 p-3 border rounded-lg">
                          <Badge variant={getLogLevelColor(log.level)} className="mt-1">
                            {log.level}
                          </Badge>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium">{log.service}</h4>
                              <span className="text-xs text-muted-foreground">{log.timestamp}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{log.message}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="maintenance" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Scheduled Maintenance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">Database Maintenance</h4>
                        <Badge variant="secondary">Scheduled</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        Routine database optimization and index rebuilding
                      </p>
                      <div className="text-sm">
                        <strong>Start:</strong> 2024-01-15 16:00:00<br />
                        <strong>Duration:</strong> 2 hours<br />
                        <strong>Impact:</strong> Read-only mode during maintenance
                      </div>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">ML Model Update</h4>
                        <Badge variant="default">In Progress</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        Deploying updated fraud detection model v2.3.1
                      </p>
                      <div className="text-sm">
                        <strong>Started:</strong> 2024-01-15 14:00:00<br />
                        <strong>Estimated completion:</strong> 2024-01-15 15:00:00<br />
                        <strong>Progress:</strong> 
                        <Progress value={75} className="mt-1" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}