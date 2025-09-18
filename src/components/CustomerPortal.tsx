import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Shield, 
  CreditCard, 
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  MoreVertical,
  Coffee,
  MapPin,
  Calendar,
  Bell
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sidebar } from '@/components/Sidebar';
import { NotificationBell } from '@/components/NotificationBell';
import { PaymentPage } from '@/components/PaymentPage';
import { useAuth } from '@/contexts/AuthContext';
import { SecurityAlertsPage } from '@/components/SecurityAlertsPage';

interface CustomerTransaction {
  id: number;
  user_id: number;
  amount: string;
  created_at: string;
  merchant_category?: string;
  status: 'completed' | 'pending' | 'blocked';
  riskLevel: 'low' | 'medium' | 'high';
  location?: string;
}

interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface Alert {
  id: number;
  transaction_id: number;
  alert_type: string;
  message: string;
  timestamp: string;
}

export function CustomerPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [transactions, setTransactions] = useState<CustomerTransaction[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  
  const API_BASE = 'http://localhost:5000';

  useEffect(() => {
    if (currentUser) {
      fetchUserData();
      fetchTransactions();
      fetchAlerts();
    }
  }, [currentUser]);

  const fetchUserData = async () => {
    try {
      const response = await fetch(`${API_BASE}/users`);
      if (response.ok) {
        const users = await response.json();
        const currentUserData = users.find((u: User) => u.username === currentUser?.username);
        if (currentUserData) {
          setUser(currentUserData);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/transactions`);
      if (response.ok) {
        const allTransactions = await response.json();
        const userTransactions = allTransactions.filter((t: CustomerTransaction) => 
          t.user_id === user?.id
        );
        
        // Add additional properties for display
        const enhancedTransactions = userTransactions.map((t: CustomerTransaction) => ({
          ...t,
          merchant: t.merchant_category || 'Unknown',
          status: t.status || 'completed',
          riskLevel: t.riskLevel || 'low',
          category: t.merchant_category || 'Other',
          location: t.location || 'Online'
        }));
        
        setTransactions(enhancedTransactions);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`${API_BASE}/alerts`);
      if (response.ok) {
        const allAlerts = await response.json();
        const userAlerts = allAlerts.filter((a: Alert) => {
          // Find if the alert belongs to a transaction of this user
          return transactions.some(t => t.id === a.transaction_id);
        });
        setAlerts(userAlerts);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  // Calculate account balance from transactions
  const calculateBalance = () => {
    if (!transactions.length) return 0;
    
    return transactions.reduce((balance, transaction) => {
      const amount = parseFloat(transaction.amount);
      // Assuming positive amounts are income and negative are expenses
      return balance + amount;
    }, 0);
  };

  // Calculate risk score based on transactions and alerts
  const calculateRiskScore = () => {
    if (!transactions.length) return 0;
    
    // Base risk from transaction risk levels
    const riskLevels = transactions.map(t => {
      switch (t.riskLevel) {
        case 'high': return 75;
        case 'medium': return 50;
        case 'low': return 25;
        default: return 0;
      }
    });
    
    const avgTransactionRisk = riskLevels.reduce((sum, risk) => sum + risk, 0) / riskLevels.length;
    
    // Increase risk based on alerts
    const alertImpact = alerts.length * 10;
    
    // Cap at 100
    return Math.min(avgTransactionRisk + alertImpact, 100);
  };

  const filteredTransactions = transactions.filter(transaction =>
    transaction.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTransactionIcon = (category: string) => {
    switch (category) {
      case 'Food & Dining':
        return Coffee;
      case 'Transportation':
        return MapPin;
      case 'Shopping':
        return CreditCard;
      default:
        return DollarSign;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (activeTab === 'dashboard') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="customer" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Welcome back, {user?.username || 'Customer'}
                </h1>
                <p className="text-muted-foreground">Manage your account and transactions</p>
              </div>
              <div className="flex items-center space-x-4">
                <NotificationBell count={alerts.length} />
              </div>
            </div>

            {/* Account Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${calculateBalance().toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">Available funds</p>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Account Security</CardTitle>
                  <Shield className={`h-4 w-4 ${
                    calculateRiskScore() < 30 ? 'text-success' : 
                    calculateRiskScore() < 70 ? 'text-yellow-500' : 'text-destructive'
                  }`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${
                    calculateRiskScore() < 30 ? 'text-success' : 
                    calculateRiskScore() < 70 ? 'text-yellow-500' : 'text-destructive'
                  }`}>
                    {calculateRiskScore().toFixed(0)}
                  </div>
                  <p className={`text-xs ${
                    calculateRiskScore() < 30 ? 'text-success' : 
                    calculateRiskScore() < 70 ? 'text-yellow-500' : 'text-destructive'
                  }`}>
                    {calculateRiskScore() < 30 ? 'Low Risk' : 
                     calculateRiskScore() < 70 ? 'Medium Risk' : 'High Risk'}
                  </p>
                  <p className="text-xs text-muted-foreground">Fraud risk score</p>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Card Status</CardTitle>
                  <CreditCard className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-success">Active</div>
                  <p className="text-xs text-muted-foreground">**** **** **** 4829</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Transactions */}
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      <span>Recent Transactions</span>
                    </CardTitle>
                    <CardDescription>Your latest account activity</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search transactions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading transactions...</div>
                ) : (
                  <div className="space-y-4">
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map((transaction) => {
                        const IconComponent = getTransactionIcon(transaction.category);
                        const isIncome = parseFloat(transaction.amount) > 0;
                        
                        return (
                          <div
                            key={transaction.id}
                            className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <IconComponent className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                <div className="font-medium">{transaction.merchant}</div>
                                <div className="text-sm text-muted-foreground flex items-center space-x-2">
                                  <Calendar className="w-3 h-3" />
                                  <span>{formatDate(transaction.created_at)}</span>
                                  <span>•</span>
                                  <span>{transaction.category}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className={`font-bold text-lg ${
                                isIncome ? 'text-success' : ''
                              }`}>
                                {isIncome ? '+' : '-'}${Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                              </div>
                              <div className="text-sm text-muted-foreground">{transaction.location}</div>
                            </div>

                            <div className="flex items-center space-x-2">
                              <Badge variant={
                                transaction.riskLevel === 'low' ? 'default' :
                                transaction.riskLevel === 'medium' ? 'secondary' : 'destructive'
                              } className="text-xs">
                                {transaction.riskLevel} risk
                              </Badge>
                              
                              <Badge variant={
                                transaction.status === 'completed' ? 'default' :
                                transaction.status === 'pending' ? 'secondary' : 'destructive'
                              }>
                                {transaction.status}
                              </Badge>
                            </div>

                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No transactions found
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  if (activeTab === 'payment') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="customer" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <PaymentPage userId={user?.id} />
          </div>
        </main>
      </div>
    );
  }

  if (activeTab === 'alerts') {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="customer" />
        
        <main className="flex-1 p-6 md:ml-0 ml-0 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <SecurityAlertsPage 
              userId={user?.id} 
              transactions={transactions} 
              alerts={alerts} 
              onRefresh={() => {
                fetchTransactions();
                fetchAlerts();
              }} 
            />
          </div>
        </main>
      </div>
    );
  }

  // For other tabs, return the sidebar with placeholder content
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} role="customer" />
      
      <main className="flex-1 p-6 md:ml-0 ml-0">
        <div className="max-w-7xl mx-auto">
          <Card className="shadow-card">
            <CardContent className="p-12 text-center">
              <div className="text-6xl mb-4">🚧</div>
              <h2 className="text-2xl font-bold mb-2">Coming Soon</h2>
              <p className="text-muted-foreground">
                {activeTab === 'settings' && 'Account settings and preferences'}
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}