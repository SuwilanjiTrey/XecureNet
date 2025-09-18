// src/components/AdminDashboard.tsx
import { useState, useEffect } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Users,
  DollarSign,
  Activity,
  Clock,
  MapPin,
  Search,
  Filter,
  MoreVertical,
  Eye,
  CheckCircle,
  XCircle,
  Zap,
  Globe,
  CreditCard,
  Settings,
  TestTube
} from 'lucide-react';
import { BlockAccountModal } from '@/components/admin/BlockAccountModal';
import { FlagTransactionModal } from '@/components/admin/FlagTransactionModal';
import { GenerateReportModal } from '@/components/admin/GenerateReportModal';
import { SystemHealthModal } from '@/components/admin/SystemHealthModal';
import { CardManagementModal } from '@/components/CardManagementModal';
import { UserManagementPage } from '@/components/admin/UserManagementModal';
import { RiskRulesPage } from '@/components/admin/RiskRulesPage';
import { AuditLogsPage } from '@/components/AuditLogsPage';
import { AnalyticsPage } from '@/components/AnalyticsPage';
import { SettingsPage } from '@/components/SettingsPage';
import { FraudAlertsPage } from '@/components/FraudAlerts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Sidebar } from '@/components/Sidebar';
import { NotificationBell } from '@/components/NotificationBell';
import { TransactionMonitor } from '@/components/TransactionMonitor';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

interface Transaction {
  id: number;
  user_id: number;
  amount: string;
  merchant_category?: string;
  timestamp: string;
  is_fraud: number;
  risk_score: number;
  location?: string;
  status: 'pending' | 'approved' | 'blocked';
}

interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
  account_status: string;
}

interface Alert {
  id: number;
  transaction_id: number;
  alert_type: string;
  message: string;
  timestamp: string;
}

interface AdminDashboardProps {
  onApiTest: () => void;
  onAIWorkflowTest: () => void;
}

const API_BASE = 'http://localhost:5000';

export function AdminDashboard({ onApiTest, onAIWorkflowTest }: AdminDashboardProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showBlockAccountModal, setShowBlockAccountModal] = useState(false);
  const [showFlagTransactionModal, setShowFlagTransactionModal] = useState(false);
  const [showGenerateReportModal, setShowGenerateReportModal] = useState(false);
  const [showSystemHealthModal, setShowSystemHealthModal] = useState(false);
  const [showCardManagementModal, setShowCardManagementModal] = useState(false);
  
  // Real data states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState({
    totalTransactions: 0,
    fraudDetected: 0,
    preventionRate: 0,
    activeUsers: 0
  });

  // Fetch real data from API
// src/components/AdminDashboard.tsx

// Update the fetchDashboardData function
const fetchDashboardData = async () => {
  setLoading(true);
  try {
    // Fetch transactions
    const transactionsResponse = await fetch(`${API_BASE}/transactions`);
    let transactionsData = [];
    if (transactionsResponse.ok) {
      transactionsData = await transactionsResponse.json();
    }

    // Fetch users
    const usersResponse = await fetch(`${API_BASE}/users`);
    let usersData = [];
    if (usersResponse.ok) {
      usersData = await usersResponse.json();
    }

    // Fetch alerts
    const alertsResponse = await fetch(`${API_BASE}/alerts`);
    let alertsData = [];
    if (alertsResponse.ok) {
      alertsData = await alertsResponse.json();
    }

    // Set state with fetched data
    setTransactions(transactionsData);
    setUsers(usersData);
    setAlerts(alertsData);

    // Calculate metrics
    const totalTransactions = transactionsData.length;
    const fraudDetected = transactionsData.filter((t: Transaction) => t.is_fraud === 1).length;
    const preventionRate = totalTransactions > 0 ? (fraudDetected / totalTransactions * 100) : 0;
    const activeUsers = usersData.filter((u: User) => u.account_status === 'active').length;
    
    setMetrics({
      totalTransactions,
      fraudDetected,
      preventionRate,
      activeUsers
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
  } finally {
    setLoading(false);
  }
};

  // Initial data fetch
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Generate chart data from real data
  const generateFraudTrendData = () => {
    // Group transactions by month and count fraud
    const monthlyData: Record<string, { detected: number; blocked: number }> = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.timestamp);
      const monthKey = date.toLocaleString('default', { month: 'short' });
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { detected: 0, blocked: 0 };
      }
      
      if (transaction.is_fraud === 1) {
        monthlyData[monthKey].detected += 1;
        if (transaction.risk_score >= 800) { // Assuming high risk score means blocked
          monthlyData[monthKey].blocked += 1;
        }
      }
    });
    
    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      detected: data.detected,
      blocked: data.blocked
    }));
  };

  const generateRiskDistributionData = () => {
    const riskLevels = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    
    transactions.forEach(transaction => {
      if (transaction.risk_score < 250) riskLevels.Low++;
      else if (transaction.risk_score < 500) riskLevels.Medium++;
      else if (transaction.risk_score < 750) riskLevels.High++;
      else riskLevels.Critical++;
    });
    
    return Object.entries(riskLevels).map(([risk, count]) => ({
      risk,
      count
    }));
  };

  const generateTransactionVolumeData = () => {
    const hourlyData: Record<string, number> = {};
    
    // Initialize all hours
    for (let i = 0; i < 24; i++) {
      const hour = i.toString().padStart(2, '0') + ':00';
      hourlyData[hour] = 0;
    }
    
    // Count transactions by hour
    transactions.forEach(transaction => {
      const date = new Date(transaction.timestamp);
      const hour = date.getHours().toString().padStart(2, '0') + ':00';
      hourlyData[hour]++;
    });
    
    return Object.entries(hourlyData).map(([time, volume]) => ({
      time,
      volume
    }));
  };

  const fraudTrendData = generateFraudTrendData();
  const riskDistributionData = generateRiskDistributionData();
  const transactionVolumeData = generateTransactionVolumeData();

  const filteredTransactions = transactions.filter(transaction =>
    transaction.merchant_category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.id.toString().includes(searchQuery)
  );

  const getRiskBadgeColor = (score: number) => {
    if (score >= 750) return 'destructive';
    if (score >= 500) return 'secondary';
    return 'default';
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'blocked': return 'destructive';
      case 'pending': return 'secondary';
      default: return 'default';
    }
  };

  const handleApprove = async (transactionId: number) => {
    try {
      const response = await fetch(`${API_BASE}/ai/flag-transaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: transactionId,
          reason: 'Approved after review',
          user_id: 1 // Admin user
        })
      });
      
      if (response.ok) {
        fetchDashboardData(); // Refresh data
      }
    } catch (error) {
      console.error('Error approving transaction:', error);
    }
  };

  const handleBlock = async (transactionId: number) => {
    try {
      const response = await fetch(`${API_BASE}/ai/block-transaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: transactionId,
          reason: 'Blocked by admin',
          user_id: 1 // Admin user
        })
      });
      
      if (response.ok) {
        fetchDashboardData(); // Refresh data
      }
    } catch (error) {
      console.error('Error blocking transaction:', error);
    }
  };

  if (activeTab === 'users') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <UserManagementPage />
          </div>
        </main>
      </div>
    );
  }

  if (activeTab === 'rules') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <RiskRulesPage />
          </div>
        </main>
      </div>
    );
  }

  if (activeTab === 'audit') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <AuditLogsPage />
          </div>
        </main>
      </div>
    );
  }

  if (activeTab === 'analytics') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <AnalyticsPage />
          </div>
        </main>
      </div>
    );
  }

  if (activeTab === 'settings') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <SettingsPage />
          </div>
        </main>
      </div>
    );
  }

  if (activeTab === 'monitor') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <TransactionMonitor />
          </div>
        </main>
      </div>
    );
  }


if (activeTab === 'alerts') {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
      
      <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          <FraudAlertsPage />
        </div>
      </main>
    </div>
  );
}


  if (activeTab === 'dashboard') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-muted-foreground">Monitor and manage fraud detection systems</p>
              </div>
              <div className="flex items-center space-x-4">
                <Button onClick={onAIWorkflowTest} variant="outline" className="flex items-center">
                  <TestTube className="mr-2 h-4 w-4" />
                  AI Workflow
                </Button>
                <Button onClick={onApiTest} variant="outline" className="flex items-center">
                  API Test
                </Button>
                <NotificationBell />
                <Button size="sm" className="bg-primary hover:bg-primary/90" onClick={() => setShowGenerateReportModal(true)}>
                  Generate Report
                </Button>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.totalTransactions}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-success">+12.3%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Fraud Detected</CardTitle>
                  <Shield className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-warning">{metrics.fraudDetected}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-destructive">+3.2%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Prevention Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-success">{metrics.preventionRate.toFixed(1)}%</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-success">+0.5%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.activeUsers}</div>
                  <p className="text-xs text-muted-foreground">
                    <span className="text-success">+8.1%</span> from last month
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Analytics Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <span>Fraud Detection Trends</span>
                  </CardTitle>
                  <CardDescription>Monthly fraud detection and prevention metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ChartContainer config={{
                      detected: {
                        label: "Detected",
                        color: "hsl(var(--primary))",
                      },
                      blocked: {
                        label: "Blocked", 
                        color: "hsl(var(--destructive))",
                      },
                    }}>
                      <AreaChart data={fraudTrendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area 
                          type="monotone" 
                          dataKey="detected" 
                          stroke="hsl(var(--primary))" 
                          fill="hsl(var(--primary))" 
                          fillOpacity={0.3}
                          name="Detected"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="blocked" 
                          stroke="hsl(var(--destructive))" 
                          fill="hsl(var(--destructive))" 
                          fillOpacity={0.3}
                          name="Blocked"
                        />
                      </AreaChart>
                    </ChartContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-primary" />
                    <span>Risk Assessment Distribution</span>
                  </CardTitle>
                  <CardDescription>Distribution of transaction risk levels</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ChartContainer config={{
                      count: {
                        label: "Transactions",
                        color: "hsl(var(--primary))",
                      },
                    }}>
                      <BarChart data={riskDistributionData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="risk" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar 
                          dataKey="count" 
                          fill="hsl(var(--primary))"
                          name="Transactions"
                        />
                      </BarChart>
                    </ChartContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Alerts */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                  <span>Recent Alerts</span>
                </CardTitle>
                <CardDescription>Latest fraud detection alerts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {alerts.slice(0, 5).map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          alert.alert_type === 'blocked' ? 'bg-destructive/10 text-destructive' :
                          alert.alert_type === 'flagged' ? 'bg-warning/10 text-warning' :
                          'bg-primary/10 text-primary'
                        }`}>
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium">{alert.alert_type}</p>
                          <p className="text-sm text-muted-foreground">{alert.message}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">
                          {new Date(alert.timestamp).toLocaleString()}
                        </p>
                        <Badge variant={
                          alert.alert_type === 'blocked' ? 'destructive' :
                          alert.alert_type === 'flagged' ? 'secondary' : 'default'
                        }>
                          {alert.alert_type}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-primary" />
                  <span>Quick Access</span>
                </CardTitle>
                <CardDescription>Frequently used administrative functions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setShowBlockAccountModal(true)}>
                    <Shield className="w-6 h-6" />
                    <span className="text-sm">Block Account</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setShowFlagTransactionModal(true)}>
                    <AlertTriangle className="w-6 h-6" />
                    <span className="text-sm">Flag Transaction</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setActiveTab('users')}>
                    <Users className="w-6 h-6" />
                    <span className="text-sm">User Management</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setShowGenerateReportModal(true)}>
                    <TrendingUp className="w-6 h-6" />
                    <span className="text-sm">Generate Report</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setShowSystemHealthModal(true)}>
                    <Globe className="w-6 h-6" />
                    <span className="text-sm">System Health</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setShowCardManagementModal(true)}>
                    <CreditCard className="w-6 h-6" />
                    <span className="text-sm">Card Management</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setActiveTab('rules')}>
                    <Activity className="w-6 h-6" />
                    <span className="text-sm">Risk Rules</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setActiveTab('audit')}>
                    <Clock className="w-6 h-6" />
                    <span className="text-sm">Audit Logs</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setActiveTab('analytics')}>
                    <TrendingUp className="w-6 h-6" />
                    <span className="text-sm">Analytics</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex flex-col space-y-2" onClick={() => setActiveTab('settings')}>
                    <Settings className="w-6 h-6" />
                    <span className="text-sm">Settings</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Modals */}
        <BlockAccountModal open={showBlockAccountModal} onOpenChange={setShowBlockAccountModal} />
        <FlagTransactionModal open={showFlagTransactionModal} onOpenChange={setShowFlagTransactionModal} />
        <GenerateReportModal open={showGenerateReportModal} onOpenChange={setShowGenerateReportModal} />
        <SystemHealthModal open={showSystemHealthModal} onOpenChange={setShowSystemHealthModal} />
        <CardManagementModal open={showCardManagementModal} onOpenChange={setShowCardManagementModal} />
      </div>
    );
  }

  // For other tabs, return the sidebar with placeholder content
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="admin" />
      
      <main className="flex-1 p-6 md:ml-0 ml-0">
        <div className="max-w-7xl mx-auto">
          <Card className="shadow-card">
            <CardContent className="p-12 text-center">
              <div className="text-6xl mb-4">🚧</div>
              <h2 className="text-2xl font-bold mb-2">Coming Soon</h2>
              <p className="text-muted-foreground">
                {activeTab === 'alerts' && 'Fraud alert management and configuration'}
                {activeTab === 'analytics' && 'Advanced analytics and reporting tools'}
                {activeTab === 'settings' && 'System settings and configuration'}
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}