// src/components/TransactionMonitor.tsx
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
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
  status: 'pending' | 'approved' | 'blocked';
}

interface User {
  id: number;
  username: string;
  email: string;
}

const API_BASE = 'http://localhost:5000';

export function TransactionMonitor() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');

  // Fetch transactions from API
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/transactions`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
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
    fetchTransactions();
    fetchUsers();
  }, []);

  // Get username by user ID
  const getUsername = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user ? user.username : 'Unknown User';
  };

  // Filter transactions based on search query and filters
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      getUsername(transaction.user_id).toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.merchant_category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.id.toString().includes(searchQuery);
    
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'pending' && transaction.risk_score > 50 && transaction.risk_score < 80) ||
      (statusFilter === 'approved' && transaction.risk_score <= 50) ||
      (statusFilter === 'blocked' && transaction.risk_score >= 80);
    
    const matchesRisk = riskFilter === 'all' ||
      (riskFilter === 'low' && transaction.risk_score < 250) ||
      (riskFilter === 'medium' && transaction.risk_score >= 250 && transaction.risk_score < 500) ||
      (riskFilter === 'high' && transaction.risk_score >= 500 && transaction.risk_score < 750) ||
      (riskFilter === 'critical' && transaction.risk_score >= 750);
    
    return matchesSearch && matchesStatus && matchesRisk;
  });

  // Determine transaction status based on risk score
  const getTransactionStatus = (riskScore: number): 'pending' | 'approved' | 'blocked' => {
    if (riskScore >= 80) return 'blocked';
    if (riskScore >= 50) return 'pending';
    return 'approved';
  };

  // Get risk category based on score
  const getRiskCategory = (score: number) => {
    if (score >= 750) return 'Critical';
    if (score >= 500) return 'High';
    if (score >= 250) return 'Medium';
    return 'Low';
  };

  const getRiskBadgeColor = (score: number) => {
    if (score >= 750) return 'destructive';
    if (score >= 500) return 'destructive';
    if (score >= 250) return 'secondary';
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

  // Handle approve transaction
  const handleApprove = async (transactionId: number) => {
    try {
      const response = await fetch(`${API_BASE}/ai/flag-transaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: transactionId,
          reason: 'Approved after manual review',
          user_id: 1 // Admin user ID
        })
      });
      
      if (response.ok) {
        fetchTransactions(); // Refresh data
      }
    } catch (error) {
      console.error('Error approving transaction:', error);
    }
  };

  // Handle block transaction
  const handleBlock = async (transactionId: number) => {
    try {
      const response = await fetch(`${API_BASE}/ai/block-transaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: transactionId,
          reason: 'Blocked by admin after manual review',
          user_id: 1 // Admin user ID
        })
      });
      
      if (response.ok) {
        fetchTransactions(); // Refresh data
      }
    } catch (error) {
      console.error('Error blocking transaction:', error);
    }
  };

  // Generate risk factors based on transaction data
  const generateRiskFactors = (transaction: Transaction): string[] => {
    const factors: string[] = [];
    
    if (transaction.risk_score >= 750) {
      factors.push('Extremely high risk score');
    } else if (transaction.risk_score >= 500) {
      factors.push('High risk score');
    } else if (transaction.risk_score >= 250) {
      factors.push('Medium risk score');
    }
    
    if (parseFloat(transaction.amount) > 1000) {
      factors.push('High transaction amount');
    }
    
    if (transaction.is_fraud === 1) {
      factors.push('Flagged as fraudulent by AI');
    }
    
    if (transaction.merchant_category === 'Online Gaming' || 
        transaction.merchant_category === 'Jewelry' || 
        transaction.merchant_category === 'Electronics') {
      factors.push('High-risk merchant category');
    }
    
    // Add some random factors for demonstration
    const possibleFactors = [
      'Unusual location',
      'New device',
      'Late night transaction',
      'Unusual spending pattern',
      'Multiple failed attempts'
    ];
    
    // Add 1-2 random factors
    const numFactors = Math.floor(Math.random() * 2) + 1;
    for (let i = 0; i < numFactors; i++) {
      const randomFactor = possibleFactors[Math.floor(Math.random() * possibleFactors.length)];
      if (!factors.includes(randomFactor)) {
        factors.push(randomFactor);
      }
    }
    
    return factors;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Transaction Monitor</h1>
          <p className="text-muted-foreground">Review flagged transactions requiring manual approval</p>
        </div>
        <Button onClick={fetchTransactions} disabled={loading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Search and Filter */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <span>Transactions Requiring Review</span>
            </CardTitle>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No transactions found matching your criteria
              </div>
            ) : (
              filteredTransactions.map((transaction) => {
                const status = getTransactionStatus(transaction.risk_score);
                const riskFactors = generateRiskFactors(transaction);
                
                return (
                  <div
                    key={transaction.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors space-y-4 md:space-y-0"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.risk_score >= 750 ? 'bg-destructive/10 text-destructive' :
                        transaction.risk_score >= 500 ? 'bg-destructive/10 text-destructive' :
                        transaction.risk_score >= 250 ? 'bg-warning/10 text-warning' :
                        'bg-primary/10 text-primary'
                      }`}>
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-medium">{getUsername(transaction.user_id)}</div>
                        <div className="text-sm text-muted-foreground flex flex-col md:flex-row md:items-center space-y-1 md:space-y-0 md:space-x-2">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(transaction.timestamp).toLocaleString()}</span>
                          </div>
                          <span>•</span>
                          <div className="flex items-center space-x-1">
                            <DollarSign className="w-3 h-3" />
                            <span>{transaction.amount} {transaction.currency}</span>
                          </div>
                          <span>•</span>
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{transaction.merchant_category || 'Unknown'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
                      <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-2">
                        <Badge variant={getRiskBadgeColor(transaction.risk_score)} className="text-xs">
                          {getRiskCategory(transaction.risk_score)} Risk
                        </Badge>
                        <Badge variant={getStatusBadgeColor(status)}>
                          {status}
                        </Badge>
                        {transaction.is_fraud === 1 && (
                          <Badge variant="destructive" className="text-xs">
                            AI Flagged
                          </Badge>
                        )}
                      </div>

                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedTransaction(transaction)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Transaction Details - #{transaction.id}</DialogTitle>
                              <DialogDescription>
                                Review transaction information and risk assessment
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                              <div>
                                <h4 className="font-semibold mb-2">Transaction Info</h4>
                                <div className="space-y-2 text-sm">
                                  <div><strong>Customer:</strong> {getUsername(transaction.user_id)}</div>
                                  <div><strong>Amount:</strong> {transaction.amount} {transaction.currency}</div>
                                  <div><strong>Merchant:</strong> {transaction.merchant_category || 'Unknown'}</div>
                                  <div><strong>Location:</strong> {transaction.location || 'Unknown'}</div>
                                  <div><strong>Time:</strong> {new Date(transaction.timestamp).toLocaleString()}</div>
                                  <div><strong>Payment Method:</strong> {transaction.payment_method || 'Unknown'}</div>
                                  <div><strong>Card Type:</strong> {transaction.card_type || 'Unknown'}</div>
                                  <div><strong>IP Address:</strong> {transaction.ip_address || 'Unknown'}</div>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-2">Risk Assessment</h4>
                                <div className="space-y-2 text-sm">
                                  <div><strong>Risk Score:</strong> {transaction.risk_score}</div>
                                  <div><strong>Risk Category:</strong> {getRiskCategory(transaction.risk_score)}</div>
                                  <div><strong>Status:</strong> {status}</div>
                                  <div><strong>AI Fraud Detection:</strong> {transaction.is_fraud === 1 ? 'Flagged as Fraudulent' : 'Not Flagged'}</div>
                                  <div><strong>Risk Factors:</strong></div>
                                  <ul className="list-disc list-inside ml-2">
                                    {riskFactors.map((factor, index) => (
                                      <li key={index}>{factor}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                            <div className="flex justify-end space-x-2">
                              <Button variant="outline" onClick={() => handleBlock(transaction.id)}>
                                <XCircle className="h-4 w-4 mr-2" />
                                Block
                              </Button>
                              <Button onClick={() => handleApprove(transaction.id)}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        {status === 'pending' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleBlock(transaction.id)}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Block
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={() => handleApprove(transaction.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Approve
                            </Button>
                          </>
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