import { useState } from 'react';
import { Search, Flag, AlertCircle, Calendar, DollarSign } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

interface FlagTransactionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Transaction {
  id: string;
  amount: number;
  timestamp: string;
  merchant: string;
  user: string;
  accountNumber: string;
  status: 'pending' | 'approved' | 'flagged' | 'blocked';
  riskScore: number;
  location: string;
}

const mockTransactions: Transaction[] = [
  {
    id: 'TXN-2001',
    amount: 2500.00,
    timestamp: '2024-01-15 14:32:15',
    merchant: 'Electronics Store',
    user: 'John Smith',
    accountNumber: '****-4829',
    status: 'pending',
    riskScore: 85,
    location: 'Miami, FL'
  },
  {
    id: 'TXN-2002',
    amount: 150.00,
    timestamp: '2024-01-15 13:45:22',
    merchant: 'Gas Station',
    user: 'Sarah Johnson',
    accountNumber: '****-7392',
    status: 'approved',
    riskScore: 45,
    location: 'New York, NY'
  },
  {
    id: 'TXN-2003',
    amount: 5000.00,
    timestamp: '2024-01-15 12:20:10',
    merchant: 'Luxury Store',
    user: 'Mike Wilson',
    accountNumber: '****-1847',
    status: 'pending',
    riskScore: 92,
    location: 'Las Vegas, NV'
  }
];

const investigators = [
  { id: 'INV-001', name: 'Alex Rodriguez' },
  { id: 'INV-002', name: 'Emma Thompson' },
  { id: 'INV-003', name: 'David Chen' },
  { id: 'INV-004', name: 'Lisa Anderson' }
];

export function FlagTransactionModal({ open, onOpenChange }: FlagTransactionModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [flagType, setFlagType] = useState('');
  const [priority, setPriority] = useState('');
  const [investigator, setInvestigator] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const filteredTransactions = mockTransactions.filter(transaction =>
    transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.merchant.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearch = () => {
    if (searchQuery && filteredTransactions.length > 0) {
      setSelectedTransaction(filteredTransactions[0]);
    }
  };

  const handleFlagTransaction = async () => {
    if (!selectedTransaction || !flagType || !priority) {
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
      title: "Transaction Flagged",
      description: `Transaction ${selectedTransaction.id} has been flagged for review.`,
    });

    // Reset form
    setSelectedTransaction(null);
    setFlagType('');
    setPriority('');
    setInvestigator('');
    setNotes('');
    setSearchQuery('');
    setIsLoading(false);
    onOpenChange(false);
  };

  const handleEscalate = async () => {
    if (!selectedTransaction) return;

    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Transaction Escalated",
      description: `Transaction ${selectedTransaction.id} has been escalated to senior management.`,
    });
    
    setIsLoading(false);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'blocked': return 'destructive';
      case 'pending': return 'secondary';
      case 'flagged': return 'destructive';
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
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-warning" />
            Flag Transaction for Review
          </DialogTitle>
          <DialogDescription>
            Search and flag suspicious transactions for manual review
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Search Section */}
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="search">Transaction Search</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="search"
                    placeholder="Transaction ID, user, or merchant..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <Button onClick={handleSearch} variant="outline">
                    <Search className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div>
                <Label htmlFor="amount-range">Amount Range</Label>
                <Input
                  id="amount-range"
                  placeholder="$100 - $5000"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="date-range">Date Range</Label>
                <Input
                  id="date-range"
                  placeholder="Last 7 days"
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Transaction Results Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Search Results</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Merchant</TableHead>
                    <TableHead>Risk Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">{transaction.id}</TableCell>
                      <TableCell>{transaction.user}</TableCell>
                      <TableCell>${transaction.amount.toLocaleString()}</TableCell>
                      <TableCell>{transaction.merchant}</TableCell>
                      <TableCell>
                        <Badge variant={getRiskBadgeColor(transaction.riskScore)}>
                          {transaction.riskScore}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeColor(transaction.status)}>
                          {transaction.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedTransaction(transaction)}
                        >
                          Select
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Selected Transaction Details */}
          {selectedTransaction && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Transaction Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Transaction ID</Label>
                    <p className="text-sm text-muted-foreground">{selectedTransaction.id}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Amount</Label>
                    <p className="text-sm text-muted-foreground">${selectedTransaction.amount.toLocaleString()}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">User</Label>
                    <p className="text-sm text-muted-foreground">{selectedTransaction.user}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Merchant</Label>
                    <p className="text-sm text-muted-foreground">{selectedTransaction.merchant}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Location</Label>
                    <p className="text-sm text-muted-foreground">{selectedTransaction.location}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Timestamp</Label>
                    <p className="text-sm text-muted-foreground">{selectedTransaction.timestamp}</p>
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <Label className="text-sm font-medium">Automated Risk Score</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant={getRiskBadgeColor(selectedTransaction.riskScore)} className="text-lg px-3 py-1">
                      {selectedTransaction.riskScore}/100
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {selectedTransaction.riskScore >= 80 ? 'High Risk' : 
                       selectedTransaction.riskScore >= 60 ? 'Medium Risk' : 'Low Risk'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Flag Details Form */}
          {selectedTransaction && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="flag-type">Flag Type *</Label>
                  <Select value={flagType} onValueChange={setFlagType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select flag type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="suspicious">Suspicious Activity</SelectItem>
                      <SelectItem value="under-review">Under Review</SelectItem>
                      <SelectItem value="false-positive">False Positive</SelectItem>
                      <SelectItem value="confirmed-fraud">Confirmed Fraud</SelectItem>
                      <SelectItem value="requires-verification">Requires Verification</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority Level *</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="investigator">Assign to Investigator</Label>
                <Select value={investigator} onValueChange={setInvestigator}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select investigator (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {investigators.map((inv) => (
                      <SelectItem key={inv.id} value={inv.id}>
                        {inv.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Investigation Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Enter investigation notes and observations..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleEscalate}
                  variant="secondary"
                  disabled={isLoading}
                >
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Escalate
                </Button>
                <Button 
                  onClick={handleFlagTransaction}
                  disabled={isLoading}
                >
                  {isLoading ? 'Flagging...' : 'Flag Transaction'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}