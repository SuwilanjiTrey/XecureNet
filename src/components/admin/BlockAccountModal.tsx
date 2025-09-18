import { useState } from 'react';
import { Search, AlertTriangle, Clock, Ban } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface BlockAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Account {
  id: string;
  email: string;
  name: string;
  registrationDate: string;
  status: 'active' | 'suspended' | 'blocked';
  totalTransactions: number;
  totalAmount: number;
  riskScore: number;
}

const mockAccounts: Account[] = [
  {
    id: 'ACC-1001',
    email: 'john.smith@email.com',
    name: 'John Smith',
    registrationDate: '2023-06-15',
    status: 'active',
    totalTransactions: 156,
    totalAmount: 45230.50,
    riskScore: 85
  },
  {
    id: 'ACC-1002',
    email: 'sarah.johnson@email.com',
    name: 'Sarah Johnson',
    registrationDate: '2023-03-22',
    status: 'active',
    totalTransactions: 89,
    totalAmount: 12750.00,
    riskScore: 45
  }
];

const recentlyBlocked = [
  { id: 'ACC-0998', name: 'Mike Wilson', email: 'mike.w@email.com', blockedDate: '2024-01-14', reason: 'Fraud Confirmed' },
  { id: 'ACC-0997', name: 'Lisa Brown', email: 'lisa.brown@email.com', blockedDate: '2024-01-13', reason: 'Suspicious Activity' },
  { id: 'ACC-0996', name: 'Tom Davis', email: 'tom.davis@email.com', blockedDate: '2024-01-12', reason: 'Policy Violation' }
];

export function BlockAccountModal({ open, onOpenChange }: BlockAccountModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState('');
  const [comments, setComments] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const filteredAccounts = mockAccounts.filter(account =>
    account.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    account.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearch = () => {
    if (searchQuery && filteredAccounts.length > 0) {
      setSelectedAccount(filteredAccounts[0]);
    }
  };

  const handleBlockAccount = async () => {
    if (!selectedAccount || !reason || !duration) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Account Blocked",
      description: `Account ${selectedAccount.id} has been blocked successfully.`,
    });

    // Reset form
    setSelectedAccount(null);
    setReason('');
    setDuration('');
    setComments('');
    setSearchQuery('');
    setIsLoading(false);
    onOpenChange(false);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'suspended': return 'secondary';
      case 'blocked': return 'destructive';
      default: return 'default';
    }
  };

  const getRiskBadgeColor = (score: number) => {
    if (score >= 80) return 'destructive';
    if (score >= 60) return 'secondary';
    return 'default';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ban className="w-5 h-5 text-destructive" />
            Block Account
          </DialogTitle>
          <DialogDescription>
            Search and block user accounts for security violations
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Search Section */}
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="search">Search Account</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="search"
                    placeholder="Enter account ID, email, or username..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <Button onClick={handleSearch} variant="outline">
                    <Search className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Account Details */}
          {selectedAccount && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Account Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Account ID</Label>
                    <p className="text-sm text-muted-foreground">{selectedAccount.id}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Name</Label>
                    <p className="text-sm text-muted-foreground">{selectedAccount.name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Email</Label>
                    <p className="text-sm text-muted-foreground">{selectedAccount.email}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Registration Date</Label>
                    <p className="text-sm text-muted-foreground">{selectedAccount.registrationDate}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Status</Label>
                    <Badge variant={getStatusBadgeColor(selectedAccount.status)} className="w-fit">
                      {selectedAccount.status}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Risk Score</Label>
                    <Badge variant={getRiskBadgeColor(selectedAccount.riskScore)} className="w-fit">
                      {selectedAccount.riskScore}
                    </Badge>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <Label className="text-sm font-medium">Transaction Summary</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Transactions</p>
                      <p className="font-medium">{selectedAccount.totalTransactions}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                      <p className="font-medium">${selectedAccount.totalAmount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Block Details Form */}
          {selectedAccount && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="reason">Reason for Blocking *</Label>
                  <Select value={reason} onValueChange={setReason}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="suspicious-activity">Suspicious Activity</SelectItem>
                      <SelectItem value="fraud-confirmed">Fraud Confirmed</SelectItem>
                      <SelectItem value="policy-violation">Policy Violation</SelectItem>
                      <SelectItem value="multiple-chargebacks">Multiple Chargebacks</SelectItem>
                      <SelectItem value="identity-verification-failed">Identity Verification Failed</SelectItem>
                      <SelectItem value="account-compromise">Account Compromise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="duration">Block Duration *</Label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="24h">Temporary - 24 hours</SelectItem>
                      <SelectItem value="7d">Temporary - 7 days</SelectItem>
                      <SelectItem value="30d">Temporary - 30 days</SelectItem>
                      <SelectItem value="90d">Temporary - 90 days</SelectItem>
                      <SelectItem value="permanent">Permanent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="comments">Additional Comments</Label>
                <Textarea
                  id="comments"
                  placeholder="Enter any additional notes or details..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Warning Message */}
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                  <div>
                    <h4 className="font-medium text-destructive">Warning</h4>
                    <p className="text-sm text-destructive/80 mt-1">
                      Blocking this account will immediately prevent all transactions and access. 
                      This action will be logged and may require additional documentation for compliance.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleBlockAccount}
                  variant="destructive"
                  disabled={isLoading}
                >
                  {isLoading ? 'Blocking Account...' : 'Block Account'}
                </Button>
              </div>
            </div>
          )}

          {/* Recently Blocked Accounts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Recently Blocked Accounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentlyBlocked.map((account) => (
                  <div key={account.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium">{account.name}</p>
                      <p className="text-sm text-muted-foreground">{account.email}</p>
                      <p className="text-xs text-muted-foreground">ID: {account.id}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <Badge variant="destructive">{account.reason}</Badge>
                      <p className="text-xs text-muted-foreground">{account.blockedDate}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}