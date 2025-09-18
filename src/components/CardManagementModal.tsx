import { useState } from 'react';
import { Search, CreditCard, Shield, AlertTriangle, Settings, Ban } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

interface CardManagementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Card {
  id: string;
  cardNumber: string;
  holderName: string;
  expiryDate: string;
  status: 'active' | 'suspended' | 'blocked' | 'expired';
  cardType: 'visa' | 'mastercard' | 'amex';
  riskScore: number;
  lastUsed: string;
  dailyLimit: number;
  monthlyLimit: number;
  totalTransactions: number;
  totalAmount: number;
}

const mockCards: Card[] = [
  {
    id: 'CARD-001',
    cardNumber: '****-****-****-4829',
    holderName: 'John Smith',
    expiryDate: '12/26',
    status: 'active',
    cardType: 'visa',
    riskScore: 85,
    lastUsed: '2024-01-15 14:32:15',
    dailyLimit: 5000,
    monthlyLimit: 50000,
    totalTransactions: 156,
    totalAmount: 45230.50
  },
  {
    id: 'CARD-002',
    cardNumber: '****-****-****-7392',
    holderName: 'Sarah Johnson',
    expiryDate: '08/25',
    status: 'suspended',
    cardType: 'mastercard',
    riskScore: 45,
    lastUsed: '2024-01-14 09:15:22',
    dailyLimit: 3000,
    monthlyLimit: 30000,
    totalTransactions: 89,
    totalAmount: 12750.00
  },
  {
    id: 'CARD-003',
    cardNumber: '****-****-****-1847',
    holderName: 'Mike Wilson',
    expiryDate: '03/27',
    status: 'blocked',
    cardType: 'amex',
    riskScore: 92,
    lastUsed: '2024-01-13 16:45:30',
    dailyLimit: 10000,
    monthlyLimit: 100000,
    totalTransactions: 234,
    totalAmount: 78500.00
  }
];

export function CardManagementModal({ open, onOpenChange }: CardManagementModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [bulkAction, setBulkAction] = useState('');
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const filteredCards = mockCards.filter(card => {
    const matchesSearch = card.cardNumber.includes(searchQuery) ||
                         card.holderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         card.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || card.status === statusFilter;
    
    const matchesRisk = riskFilter === 'all' || 
                       (riskFilter === 'high' && card.riskScore >= 80) ||
                       (riskFilter === 'medium' && card.riskScore >= 60 && card.riskScore < 80) ||
                       (riskFilter === 'low' && card.riskScore < 60);
    
    return matchesSearch && matchesStatus && matchesRisk;
  });

  const handleCardSelection = (cardId: string, checked: boolean) => {
    if (checked) {
      setSelectedCards([...selectedCards, cardId]);
    } else {
      setSelectedCards(selectedCards.filter(id => id !== cardId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCards(filteredCards.map(card => card.id));
    } else {
      setSelectedCards([]);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedCards.length === 0) {
      toast({
        title: "Selection Required",
        description: "Please select cards and an action.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Bulk Action Completed",
      description: `${bulkAction} applied to ${selectedCards.length} cards.`,
    });

    setSelectedCards([]);
    setBulkAction('');
    setIsLoading(false);
  };

  const handleCardAction = async (cardId: string, action: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Action Completed",
      description: `Card ${cardId} has been ${action}.`,
    });
    
    setIsLoading(false);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'suspended': return 'secondary';
      case 'blocked': return 'destructive';
      case 'expired': return 'outline';
      default: return 'default';
    }
  };

  const getRiskBadgeColor = (score: number) => {
    if (score >= 80) return 'destructive';
    if (score >= 60) return 'secondary';
    return 'default';
  };

  const getCardTypeIcon = (type: string) => {
    // In a real app, you'd use actual card brand icons
    return <CreditCard className="w-4 h-4" />;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            Card Management
          </DialogTitle>
          <DialogDescription>
            Manage payment cards, limits, and security settings
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Card Overview</TabsTrigger>
            <TabsTrigger value="limits">Transaction Limits</TabsTrigger>
            <TabsTrigger value="security">Security Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Search and Filters */}
            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label htmlFor="search">Search Cards</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="search"
                    placeholder="Card number, holder name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Button variant="outline">
                    <Search className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div>
                <Label htmlFor="status-filter">Status Filter</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="risk-filter">Risk Level</Label>
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risk Levels</SelectItem>
                    <SelectItem value="high">High Risk (80+)</SelectItem>
                    <SelectItem value="medium">Medium Risk (60-79)</SelectItem>
                    <SelectItem value="low">Low Risk (&lt;60)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedCards.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="font-medium">{selectedCards.length} cards selected</span>
                      <Select value={bulkAction} onValueChange={setBulkAction}>
                        <SelectTrigger className="w-[200px]">
                          <SelectValue placeholder="Select action" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="suspend">Suspend Cards</SelectItem>
                          <SelectItem value="activate">Activate Cards</SelectItem>
                          <SelectItem value="block">Block Cards</SelectItem>
                          <SelectItem value="update-limits">Update Limits</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleBulkAction} disabled={isLoading}>
                      Apply Action
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Cards Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedCards.length === filteredCards.length && filteredCards.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Card</TableHead>
                      <TableHead>Holder</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Risk Score</TableHead>
                      <TableHead>Last Used</TableHead>
                      <TableHead>Limits</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCards.map((card) => (
                      <TableRow key={card.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedCards.includes(card.id)}
                            onCheckedChange={(checked) => 
                              handleCardSelection(card.id, checked as boolean)
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getCardTypeIcon(card.cardType)}
                            <div>
                              <div className="font-medium">{card.cardNumber}</div>
                              <div className="text-sm text-muted-foreground">Exp: {card.expiryDate}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{card.holderName}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeColor(card.status)}>
                            {card.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getRiskBadgeColor(card.riskScore)}>
                            {card.riskScore}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{card.lastUsed}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>Daily: ${card.dailyLimit.toLocaleString()}</div>
                            <div>Monthly: ${card.monthlyLimit.toLocaleString()}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedCard(card)}
                            >
                              <Settings className="w-3 h-3" />
                            </Button>
                            {card.status === 'active' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCardAction(card.id, 'suspended')}
                              >
                                <Ban className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="limits" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Transaction Limit Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="card-select">Select Card</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a card" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockCards.map((card) => (
                            <SelectItem key={card.id} value={card.id}>
                              {card.cardNumber} - {card.holderName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="daily-limit">Daily Limit ($)</Label>
                      <Input
                        id="daily-limit"
                        type="number"
                        placeholder="5000"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="monthly-limit">Monthly Limit ($)</Label>
                      <Input
                        id="monthly-limit"
                        type="number"
                        placeholder="50000"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="single-transaction">Single Transaction Limit ($)</Label>
                      <Input
                        id="single-transaction"
                        type="number"
                        placeholder="2500"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="atm-limit">ATM Daily Limit ($)</Label>
                      <Input
                        id="atm-limit"
                        type="number"
                        placeholder="1000"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button>Update Limits</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Security Alerts & Suspicious Patterns
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                      <div>
                        <h4 className="font-medium text-destructive">High Risk Pattern Detected</h4>
                        <p className="text-sm text-destructive/80 mt-1">
                          Card ****-1847 (Mike Wilson) - Multiple high-value transactions in unusual locations
                        </p>
                        <div className="text-xs text-destructive/60 mt-2">
                          Detected: 2024-01-15 13:45:00 | Risk Score: 92
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border border-secondary/20 bg-secondary/5 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-secondary mt-0.5" />
                      <div>
                        <h4 className="font-medium">Velocity Check Alert</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Card ****-4829 (John Smith) - 5 transactions within 10 minutes
                        </p>
                        <div className="text-xs text-muted-foreground mt-2">
                          Detected: 2024-01-15 12:30:00 | Risk Score: 75
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <h4 className="font-medium">Geographic Anomaly</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Card ****-7392 (Sarah Johnson) - Transaction in different country than usual
                        </p>
                        <div className="text-xs text-muted-foreground mt-2">
                          Detected: 2024-01-15 11:15:00 | Risk Score: 68
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}