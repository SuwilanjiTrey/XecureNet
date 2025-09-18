import { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Send, 
  DollarSign,
  User,
  Building,
  Hash,
  Calendar,
  Shield
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

interface Transaction {
  id: number;
  user_id: number;
  amount: string;
  created_at: string;
  merchant_category?: string;
  status: 'completed' | 'pending' | 'blocked';
}

interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface PaymentPageProps {
  userId?: number;
}

export function PaymentPage({ userId }: PaymentPageProps) {
  const [paymentType, setPaymentType] = useState('transfer');
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const API_BASE = 'http://localhost:5000';

  useEffect(() => {
    if (userId) {
      fetchRecentTransactions();
      fetchUsers();
    }
  }, [userId]);

  const fetchRecentTransactions = async () => {
    try {
      const response = await fetch(`${API_BASE}/transactions`);
      if (response.ok) {
        const allTransactions = await response.json();
        const userTransactions = allTransactions
          .filter((t: Transaction) => t.user_id === userId)
          .sort((a: Transaction, b: Transaction) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
          .slice(0, 5);
        setRecentTransactions(userTransactions);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE}/users`);
      if (response.ok) {
        const data = await response.json();
        // Filter out current user
        const otherUsers = data.filter((u: User) => u.id !== userId);
        setUsers(otherUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    
    try {
      // Create a new transaction
      const transactionData = {
        user_id: userId,
        amount: `-${amount}`, // Negative for outgoing payments
        merchant_category: paymentType === 'transfer' ? 'Bank Transfer' : 
                           paymentType === 'bill' ? 'Bill Payment' :
                           paymentType === 'p2p' ? 'Person to Person' : 'Merchant Payment'
      };
      
      const response = await fetch(`${API_BASE}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionData)
      });
      
      if (response.ok) {
        setSuccess(true);
        // Reset form
        setAmount('');
        setRecipient('');
        setAccountNumber('');
        setDescription('');
        // Refresh recent transactions
        fetchRecentTransactions();
      } else {
        const data = await response.json();
        setError(data.message || 'Payment failed. Please try again.');
      }
    } catch (err) {
      setError('Payment failed. Please check your connection and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = (userId: string) => {
    const selectedUser = users.find(u => u.id === parseInt(userId));
    if (selectedUser) {
      setRecipient(selectedUser.username);
      setAccountNumber(`ACC-${selectedUser.id.toString().padStart(4, '0')}`);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Make Payment</h1>
        <p className="text-muted-foreground">Send money securely to friends, family, or businesses</p>
      </div>

      {success && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 text-green-700">
              <Shield className="h-5 w-5" />
              <span className="font-medium">Payment sent successfully!</span>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="text-red-700">{error}</div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Form */}
        <div className="lg:col-span-2">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-primary" />
                <span>Payment Details</span>
              </CardTitle>
              <CardDescription>
                Enter the details for your payment transaction
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Payment Type */}
                <div className="space-y-2">
                  <Label htmlFor="payment-type">Payment Type</Label>
                  <Select value={paymentType} onValueChange={setPaymentType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="transfer">Bank Transfer</SelectItem>
                      <SelectItem value="bill">Bill Payment</SelectItem>
                      <SelectItem value="p2p">Person to Person</SelectItem>
                      <SelectItem value="merchant">Merchant Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Amount */}
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="pl-10"
                      step="0.01"
                      min="0.01"
                      required
                    />
                  </div>
                </div>

                {/* Recipient */}
                {paymentType === 'p2p' ? (
                  <div className="space-y-2">
                    <Label htmlFor="recipient-user">Select User</Label>
                    <Select onValueChange={handleUserSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a user" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map(user => (
                          <SelectItem key={user.id} value={user.id.toString()}>
                            {user.username} ({user.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="recipient">Recipient Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="recipient"
                        placeholder="Enter recipient name"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Account Number */}
                <div className="space-y-2">
                  <Label htmlFor="account-number">Account Number</Label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="account-number"
                      placeholder="Enter account number"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Payment description or memo"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Processing...' : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Payment
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Payment Summary & Security */}
        <div className="space-y-6">
          {/* Payment Summary */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Payment Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount:</span>
                <span className="font-medium">${amount || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fee:</span>
                <span className="font-medium">$0.00</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between">
                  <span className="font-medium">Total:</span>
                  <span className="font-bold text-lg">${amount || '0.00'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Info */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-lg">
                <Shield className="w-5 h-5 text-success" />
                <span>Security</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>256-bit SSL encryption</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>Fraud monitoring active</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span>Multi-factor authentication</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentTransactions.length > 0 ? (
                  recentTransactions.map(transaction => (
                    <div key={transaction.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg">
                      <div>
                        <div className="font-medium text-sm">
                          {transaction.merchant_category || 'Transaction'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(transaction.created_at)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          ${Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                        </div>
                        <Badge 
                          variant={
                            transaction.status === 'completed' ? 'default' :
                            transaction.status === 'pending' ? 'secondary' : 'destructive'
                          }
                          className="text-xs"
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-muted-foreground py-4">
                    No recent transactions
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}