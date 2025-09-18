// src/components/FraudAlertsPage.tsx

// Update the imports to include Tooltip
import { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  Search,
  Filter,
  Clock,
  DollarSign,
  MapPin,
  Shield,
  Eye,
  CheckCircle,
  XCircle,
  RefreshCw,
  User,
  CreditCard,
  Calendar,
  TrendingUp,
  TrendingDown,
  Tooltip
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface Alert {
  id: number;
  transaction_id: number;
  alert_type: string;
  message: string;
  timestamp: string;
}

interface Transaction {
  id: number;
  user_id: number;
  amount: string;
  currency: string;
  merchant_category?: string;
  timestamp: string;
  location?: string;
  card_type?: string;
  payment_method?: string;
  ip_address?: string;
  device_fingerprint?: string;
  risk_score: number;
  is_fraud: number;
}

interface User {
  id: number;
  username: string;
  email: string;
}

const API_BASE = 'http://localhost:5000';

export function FraudAlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Fetch alerts from API
  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/alerts`);
      if (response.ok) {
        const data = await response.json();
        setAlerts(data);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch transactions from API
  const fetchTransactions = async () => {
    try {
      const response = await fetch(`${API_BASE}/transactions`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE}/users`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchAlerts();
    fetchTransactions();
    fetchUsers();
  }, []);

  // Get transaction by ID
  const getTransactionById = (id: number) => {
    return transactions.find(t => t.id === id);
  };

  // Get username by user ID
  const getUsername = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user ? user.username : 'Unknown User';
  };

  // Filter and sort alerts
  const filteredAlerts = alerts.filter(alert => {
    const transaction = getTransactionById(alert.transaction_id);
    const username = transaction ? getUsername(transaction.user_id) : '';
    
    const matchesSearch = 
      username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.alert_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.id.toString().includes(searchQuery);
    
    const matchesType = typeFilter === 'all' || alert.alert_type === typeFilter;
    
    const now = new Date();
    const alertDate = new Date(alert.timestamp);
    let matchesTime = true;
    
    if (timeFilter === 'today') {
      matchesTime = alertDate.toDateString() === now.toDateString();
    } else if (timeFilter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesTime = alertDate >= weekAgo;
    } else if (timeFilter === 'month') {
      const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      matchesTime = alertDate >= monthAgo;
    }
    
    return matchesSearch && matchesType && matchesTime;
  }).sort((a, b) => {
    const dateA = new Date(a.timestamp);
    const dateB = new Date(b.timestamp);
    
    if (sortBy === 'newest') {
      return dateB.getTime() - dateA.getTime();
    } else {
      return dateA.getTime() - dateB.getTime();
    }
  });

  // Generate alert type distribution data for charts
  const generateAlertTypeData = () => {
    const typeCount: Record<string, number> = {};
    
    alerts.forEach(alert => {
      if (!typeCount[alert.alert_type]) {
        typeCount[alert.alert_type] = 0;
      }
      typeCount[alert.alert_type]++;
    });
    
    return Object.entries(typeCount).map(([type, count]) => ({
      type,
      count
    }));
  };

  // Generate alert timeline data
  const generateTimelineData = () => {
    const dailyCount: Record<string, number> = {};
    
    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailyCount[dateStr] = 0;
    }
    
    // Count alerts by day
    alerts.forEach(alert => {
      const dateStr = new Date(alert.timestamp).toISOString().split('T')[0];
      if (dailyCount[dateStr] !== undefined) {
        dailyCount[dateStr]++;
      }
    });
    
    return Object.entries(dailyCount).map(([date, count]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count
    }));
  };

  const alertTypeData = generateAlertTypeData();
  const timelineData = generateTimelineData();

  const getAlertBadgeColor = (type: string) => {
    switch (type) {
      case 'blocked': return 'destructive';
      case 'flagged': return 'secondary';
      case 'suspicious': return 'warning';
      default: return 'default';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'blocked': return XCircle;
      case 'flagged': return AlertTriangle;
      case 'suspicious': return Shield;
      default: return AlertTriangle;
    }
  };

  // Handle resolve alert
  const handleResolveAlert = async (alertId: number) => {
    try {
      // This would be a new API endpoint to resolve alerts
      // For now, we'll just remove it from the list
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  // Handle escalate alert
  const handleEscalateAlert = async (alertId: number) => {
    try {
      // This would be a new API endpoint to escalate alerts
      // For now, we'll just update the alert type
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, alert_type: 'flagged' } 
            : alert
        )
      );
    } catch (error) {
      console.error('Error escalating alert:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Fraud Alerts</h1>
          <p className="text-muted-foreground">Monitor and manage fraud detection alerts</p>
        </div>
        <Button onClick={fetchAlerts} disabled={loading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-destructive">+12%</span> from last week
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked Transactions</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {alerts.filter(a => a.alert_type === 'blocked').length}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-success">-5%</span> from last week
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flagged Transactions</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {alerts.filter(a => a.alert_type === 'flagged').length}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-destructive">+3%</span> from last week
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspicious Activity</CardTitle>
            <Shield className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">
              {alerts.filter(a => a.alert_type === 'suspicious').length}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-success">-2%</span> from last week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span>Alert Timeline</span>
            </CardTitle>
            <CardDescription>Daily alert count over the last week</CardDescription>
          </CardHeader>
          <CardContent>
           
<div className="h-[300px]">
  <ChartContainer config={{
    count: {
      label: "Alerts",
      color: "hsl(var(--primary))",
    },
  }}>
    <LineChart data={timelineData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="date" />
      <YAxis />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Line 
        type="monotone" 
        dataKey="count" 
        stroke="hsl(var(--primary))" 
        strokeWidth={2}
        name="Alerts"
      />
    </LineChart>
  </ChartContainer>
</div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-primary" />
              <span>Alert Type Distribution</span>
            </CardTitle>
            <CardDescription>Breakdown of alert types</CardDescription>
          </CardHeader>
          <CardContent>

<div className="h-[300px]">
  <ChartContainer config={{
    count: {
      label: "Alerts",
      color: "hsl(var(--primary))",
    },
  }}>
    <PieChart>
      <Pie
        data={alertTypeData}
        cx="50%"
        cy="50%"
        labelLine={false}
        outerRadius={80}
        fill="#8884d8"
        dataKey="count"
        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
      >
        {alertTypeData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={
            entry.type === 'blocked' ? 'hsl(var(--destructive))' :
            entry.type === 'flagged' ? 'hsl(var(--warning))' :
            'hsl(var(--secondary))'
          } />
        ))}
      </Pie>
      <ChartTooltip />
    </PieChart>
  </ChartContainer>
</div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts List */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <span>Recent Alerts</span>
            </CardTitle>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search alerts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-64"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Alert Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                  <SelectItem value="suspicious">Suspicious</SelectItem>
                </SelectContent>
              </Select>
              <Select value={timeFilter} onValueChange={setTimeFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Time Period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredAlerts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No alerts found matching your criteria
              </div>
            ) : (
              filteredAlerts.map((alert) => {
                const transaction = getTransactionById(alert.transaction_id);
                const AlertIcon = getAlertIcon(alert.alert_type);
                
                return (
                  <div
                    key={alert.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors space-y-4 md:space-y-0"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        alert.alert_type === 'blocked' ? 'bg-destructive/10 text-destructive' :
                        alert.alert_type === 'flagged' ? 'bg-warning/10 text-warning' :
                        'bg-secondary/10 text-secondary'
                      }`}>
                        <AlertIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-medium">{alert.alert_type}</div>
                        <div className="text-sm text-muted-foreground flex flex-col md:flex-row md:items-center space-y-1 md:space-y-0 md:space-x-2">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(alert.timestamp).toLocaleString()}</span>
                          </div>
                          {transaction && (
                            <>
                              <span>•</span>
                              <div className="flex items-center space-x-1">
                                <User className="w-3 h-3" />
                                <span>{getUsername(transaction.user_id)}</span>
                              </div>
                              <span>•</span>
                              <div className="flex items-center space-x-1">
                                <DollarSign className="w-3 h-3" />
                                <span>{transaction.amount} {transaction.currency}</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-2">
                      <Badge variant={getAlertBadgeColor(alert.alert_type)}>
                        {alert.alert_type}
                      </Badge>
                      {transaction && (
                        <Badge variant={transaction.risk_score >= 750 ? 'destructive' : 'secondary'}>
                          Risk: {transaction.risk_score}
                        </Badge>
                      )}

                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedAlert(alert)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Alert Details - #{alert.id}</DialogTitle>
                              <DialogDescription>
                                Review alert information and associated transaction
                              </DialogDescription>
                            </DialogHeader>
                            {transaction && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                                <div>
                                  <h4 className="font-semibold mb-2">Alert Information</h4>
                                  <div className="space-y-2 text-sm">
                                    <div><strong>Type:</strong> {alert.alert_type}</div>
                                    <div><strong>Message:</strong> {alert.message}</div>
                                    <div><strong>Time:</strong> {new Date(alert.timestamp).toLocaleString()}</div>
                                  </div>
                                </div>
                                <div>
                                  <h4 className="font-semibold mb-2">Transaction Details</h4>
                                  <div className="space-y-2 text-sm">
                                    <div><strong>Customer:</strong> {getUsername(transaction.user_id)}</div>
                                    <div><strong>Amount:</strong> {transaction.amount} {transaction.currency}</div>
                                    <div><strong>Merchant:</strong> {transaction.merchant_category || 'Unknown'}</div>
                                    <div><strong>Location:</strong> {transaction.location || 'Unknown'}</div>
                                    <div><strong>Risk Score:</strong> {transaction.risk_score}</div>
                                    <div><strong>Fraud Status:</strong> {transaction.is_fraud === 1 ? 'Flagged as Fraudulent' : 'Not Flagged'}</div>
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="flex justify-end space-x-2">
                              <Button variant="outline" onClick={() => handleResolveAlert(alert.id)}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Resolve
                              </Button>
                              <Button onClick={() => handleEscalateAlert(alert.id)}>
                                <AlertTriangle className="h-4 w-4 mr-2" />
                                Escalate
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        {alert.alert_type === 'suspicious' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleEscalateAlert(alert.id)}
                          >
                            <AlertTriangle className="h-4 w-4 mr-2" />
                            Escalate
                          </Button>
                        )}
                        
                        {alert.alert_type !== 'resolved' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleResolveAlert(alert.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Resolve
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}