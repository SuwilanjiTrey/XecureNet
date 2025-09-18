import { useState } from 'react';
import { Search, Download, Filter, Calendar, User, Activity, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  userAgent: string;
  status: 'success' | 'failure' | 'warning';
  details: string;
  riskLevel: 'low' | 'medium' | 'high';
  location: string;
}

const mockAuditLogs: AuditLog[] = [
  {
    id: 'LOG-001',
    timestamp: '2024-01-15 14:35:20',
    user: 'admin@xecure.com',
    userRole: 'Administrator',
    action: 'BLOCK_ACCOUNT',
    resource: 'User Account',
    resourceId: 'USR-1003',
    ipAddress: '192.168.1.105',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    status: 'success',
    details: 'Account blocked due to suspicious activity - multiple high-risk transactions',
    riskLevel: 'high',
    location: 'New York, NY'
  },
  {
    id: 'LOG-002',
    timestamp: '2024-01-15 14:32:15',
    user: 'analyst@xecure.com',
    userRole: 'Fraud Analyst',
    action: 'FLAG_TRANSACTION',
    resource: 'Transaction',
    resourceId: 'TXN-2001',
    ipAddress: '192.168.1.110',
    userAgent: 'Mozilla/5.0 (macOS; Intel Mac OS X 10_15_7)',
    status: 'success',
    details: 'Transaction flagged for manual review - risk score 85',
    riskLevel: 'medium',
    location: 'San Francisco, CA'
  },
  {
    id: 'LOG-003',
    timestamp: '2024-01-15 14:28:45',
    user: 'admin@xecure.com',
    userRole: 'Administrator',
    action: 'UPDATE_RISK_RULE',
    resource: 'Risk Rule',
    resourceId: 'RULE-001',
    ipAddress: '192.168.1.105',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    status: 'success',
    details: 'Updated High Value Transaction Alert rule - threshold changed to $5000',
    riskLevel: 'low',
    location: 'New York, NY'
  },
  {
    id: 'LOG-004',
    timestamp: '2024-01-15 14:25:10',
    user: 'support@xecure.com',
    userRole: 'Support Agent',
    action: 'ACCESS_USER_DATA',
    resource: 'User Profile',
    resourceId: 'USR-1001',
    ipAddress: '192.168.1.115',
    userAgent: 'Mozilla/5.0 (Linux; Android 10)',
    status: 'failure',
    details: 'Unauthorized access attempt - insufficient permissions',
    riskLevel: 'high',
    location: 'Chicago, IL'
  },
  {
    id: 'LOG-005',
    timestamp: '2024-01-15 14:20:30',
    user: 'system@xecure.com',
    userRole: 'System',
    action: 'AUTO_BLOCK_CARD',
    resource: 'Payment Card',
    resourceId: 'CARD-003',
    ipAddress: '10.0.0.1',
    userAgent: 'XecureNet-System/1.0',
    status: 'success',
    details: 'Card automatically blocked by ML fraud detection model - confidence 94%',
    riskLevel: 'high',
    location: 'System'
  }
];

const complianceReports = [
  {
    id: 'COMP-001',
    name: 'PCI DSS Compliance Report',
    period: 'Q4 2023',
    status: 'Compliant',
    lastGenerated: '2024-01-01',
    violations: 0
  },
  {
    id: 'COMP-002',
    name: 'SOX Audit Trail',
    period: 'December 2023',
    status: 'Compliant',
    lastGenerated: '2024-01-01',
    violations: 0
  },
  {
    id: 'COMP-003',
    name: 'GDPR Data Access Log',
    period: 'December 2023',
    status: 'Review Required',
    lastGenerated: '2024-01-01',
    violations: 2
  }
];

export function AuditLogsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const filteredLogs = mockAuditLogs.filter(log => {
    const matchesSearch = log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.resourceId.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesUser = userFilter === 'all' || log.userRole === userFilter;
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    const matchesRisk = riskFilter === 'all' || log.riskLevel === riskFilter;
    
    return matchesSearch && matchesUser && matchesAction && matchesStatus && matchesRisk;
  });

  const handleExport = async () => {
    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast({
      title: "Export Completed",
      description: "Audit logs have been exported successfully.",
    });
    
    setIsExporting(false);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'success': return 'default';
      case 'failure': return 'destructive';
      case 'warning': return 'secondary';
      default: return 'default';
    }
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'destructive';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failure': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default: return <CheckCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            Audit Logs & Compliance
          </h1>
          <p className="text-muted-foreground">Comprehensive audit trail and compliance reporting</p>
        </div>
        <Button onClick={handleExport} disabled={isExporting}>
          <Download className="w-4 h-4 mr-2" />
          {isExporting ? 'Exporting...' : 'Export Logs'}
        </Button>
      </div>

      <Tabs defaultValue="audit-logs" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="audit-logs">Audit Logs</TabsTrigger>
          <TabsTrigger value="compliance">Compliance Reports</TabsTrigger>
          <TabsTrigger value="retention">Data Retention</TabsTrigger>
          <TabsTrigger value="integrity">Log Integrity</TabsTrigger>
        </TabsList>

        <TabsContent value="audit-logs" className="space-y-4">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-5 gap-4">
                <div>
                  <Label htmlFor="search">Search Logs</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="search"
                      placeholder="User, action, or resource..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button variant="outline">
                      <Search className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label>User Role</Label>
                  <Select value={userFilter} onValueChange={setUserFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="Administrator">Administrator</SelectItem>
                      <SelectItem value="Fraud Analyst">Fraud Analyst</SelectItem>
                      <SelectItem value="Support Agent">Support Agent</SelectItem>
                      <SelectItem value="System">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Action</Label>
                  <Select value={actionFilter} onValueChange={setActionFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Actions</SelectItem>
                      <SelectItem value="BLOCK_ACCOUNT">Block Account</SelectItem>
                      <SelectItem value="FLAG_TRANSACTION">Flag Transaction</SelectItem>
                      <SelectItem value="UPDATE_RISK_RULE">Update Risk Rule</SelectItem>
                      <SelectItem value="ACCESS_USER_DATA">Access User Data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                      <SelectItem value="failure">Failure</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Risk Level</Label>
                  <Select value={riskFilter} onValueChange={setRiskFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Risk Levels</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Audit Logs Table */}
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-[600px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Resource</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Risk Level</TableHead>
                      <TableHead>Location</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow 
                        key={log.id} 
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => setSelectedLog(log)}
                      >
                        <TableCell className="font-mono text-sm">{log.timestamp}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{log.user}</div>
                            <div className="text-sm text-muted-foreground">{log.userRole}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{log.action.replace(/_/g, ' ')}</Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{log.resource}</div>
                            <div className="text-sm text-muted-foreground">{log.resourceId}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(log.status)}
                            <Badge variant={getStatusBadgeColor(log.status)}>
                              {log.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getRiskBadgeColor(log.riskLevel)}>
                            {log.riskLevel}
                          </Badge>
                        </TableCell>
                        <TableCell>{log.location}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {complianceReports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{report.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{report.period}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Status:</span>
                      <Badge variant={report.status === 'Compliant' ? 'default' : 'secondary'}>
                        {report.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Violations:</span>
                      <span className={`text-sm ${report.violations === 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {report.violations}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Last Generated:</span>
                      <span className="text-sm text-muted-foreground">{report.lastGenerated}</span>
                    </div>
                    <Button className="w-full" size="sm">
                      Generate Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="retention" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Retention Policy</CardTitle>
              <p className="text-sm text-muted-foreground">Configure how long audit logs are retained</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label>Standard Audit Logs</Label>
                  <Select defaultValue="7-years">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-year">1 Year</SelectItem>
                      <SelectItem value="3-years">3 Years</SelectItem>
                      <SelectItem value="7-years">7 Years</SelectItem>
                      <SelectItem value="permanent">Permanent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>High-Risk Events</Label>
                  <Select defaultValue="permanent">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7-years">7 Years</SelectItem>
                      <SelectItem value="10-years">10 Years</SelectItem>
                      <SelectItem value="permanent">Permanent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="border-t pt-6">
                <h4 className="font-medium mb-4">Storage Statistics</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">2.3 TB</div>
                    <div className="text-sm text-muted-foreground">Total Storage Used</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">45.2M</div>
                    <div className="text-sm text-muted-foreground">Total Log Entries</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">99.9%</div>
                    <div className="text-sm text-muted-foreground">Data Integrity</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Log Integrity Verification</CardTitle>
              <p className="text-sm text-muted-foreground">Cryptographic verification of audit log integrity</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Hash Algorithm</Label>
                    <p className="text-sm text-muted-foreground">SHA-256</p>
                  </div>
                  <div>
                    <Label>Last Verification</Label>
                    <p className="text-sm text-muted-foreground">2024-01-15 14:30:00</p>
                  </div>
                  <div>
                    <Label>Verification Status</Label>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-green-600">All logs verified</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label>Tamper Detection</Label>
                    <p className="text-sm text-muted-foreground">No tampering detected</p>
                  </div>
                  <div>
                    <Label>Chain Integrity</Label>
                    <p className="text-sm text-muted-foreground">100% intact</p>
                  </div>
                  <div>
                    <Label>Backup Status</Label>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-green-600">Backed up hourly</span>
                    </div>
                  </div>
                </div>
              </div>

              <Button>Run Integrity Check</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Log Detail Dialog */}
      {selectedLog && (
        <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                <span>Audit Log Details</span>
              </div>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Log ID</Label>
                  <p className="text-sm text-muted-foreground">{selectedLog.id}</p>
                </div>
                <div>
                  <Label>Timestamp</Label>
                  <p className="text-sm text-muted-foreground">{selectedLog.timestamp}</p>
                </div>
                <div>
                  <Label>User</Label>
                  <p className="text-sm text-muted-foreground">{selectedLog.user}</p>
                </div>
                <div>
                  <Label>Role</Label>
                  <p className="text-sm text-muted-foreground">{selectedLog.userRole}</p>
                </div>
                <div>
                  <Label>Action</Label>
                  <Badge variant="outline">{selectedLog.action.replace(/_/g, ' ')}</Badge>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge variant={getStatusBadgeColor(selectedLog.status)}>
                    {selectedLog.status}
                  </Badge>
                </div>
                <div>
                  <Label>IP Address</Label>
                  <p className="text-sm text-muted-foreground">{selectedLog.ipAddress}</p>
                </div>
                <div>
                  <Label>Location</Label>
                  <p className="text-sm text-muted-foreground">{selectedLog.location}</p>
                </div>
              </div>
              
              <div>
                <Label>Resource</Label>
                <p className="text-sm text-muted-foreground">{selectedLog.resource} ({selectedLog.resourceId})</p>
              </div>
              
              <div>
                <Label>Details</Label>
                <p className="text-sm text-muted-foreground bg-muted p-3 rounded">{selectedLog.details}</p>
              </div>
              
              <div>
                <Label>User Agent</Label>
                <p className="text-xs text-muted-foreground bg-muted p-2 rounded font-mono">{selectedLog.userAgent}</p>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedLog(null)}>
                  Close
                </Button>
                <Button>Export Log</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}