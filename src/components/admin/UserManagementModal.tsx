import { useState } from 'react';
import { Search, Filter, Users, Eye, Edit, Ban, MoreVertical, Download, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface User {
  id: string;
  name: string;
  email: string;
  registrationDate: string;
  status: 'active' | 'suspended' | 'blocked';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  totalTransactions: number;
  totalAmount: number;
  lastActivity: string;
  verificationStatus: 'verified' | 'pending' | 'failed';
  location: string;
  phone: string;
}

const mockUsers: User[] = [
  {
    id: 'USR-1001',
    name: 'John Smith',
    email: 'john.smith@email.com',
    registrationDate: '2023-06-15',
    status: 'active',
    riskLevel: 'high',
    totalTransactions: 156,
    totalAmount: 45230.50,
    lastActivity: '2024-01-15 14:32:15',
    verificationStatus: 'verified',
    location: 'Miami, FL',
    phone: '+1-555-0123'
  },
  {
    id: 'USR-1002',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@email.com',
    registrationDate: '2023-03-22',
    status: 'active',
    riskLevel: 'low',
    totalTransactions: 89,
    totalAmount: 12750.00,
    lastActivity: '2024-01-15 13:45:22',
    verificationStatus: 'verified',
    location: 'New York, NY',
    phone: '+1-555-0456'
  },
  {
    id: 'USR-1003',
    name: 'Mike Wilson',
    email: 'mike.wilson@email.com',
    registrationDate: '2023-08-10',
    status: 'suspended',
    riskLevel: 'critical',
    totalTransactions: 234,
    totalAmount: 78500.00,
    lastActivity: '2024-01-14 16:20:10',
    verificationStatus: 'failed',
    location: 'Las Vegas, NV',
    phone: '+1-555-0789'
  },
  {
    id: 'USR-1004',
    name: 'Lisa Anderson',
    email: 'lisa.anderson@email.com',
    registrationDate: '2023-11-05',
    status: 'active',
    riskLevel: 'medium',
    totalTransactions: 67,
    totalAmount: 23400.00,
    lastActivity: '2024-01-15 12:18:45',
    verificationStatus: 'pending',
    location: 'Chicago, IL',
    phone: '+1-555-0321'
  }
];

const riskAssessmentHistory = [
  { date: '2024-01-15', score: 85, event: 'Large transaction in unusual location' },
  { date: '2024-01-10', score: 72, event: 'Multiple transactions in short timeframe' },
  { date: '2024-01-05', score: 68, event: 'New merchant category usage' },
  { date: '2024-01-01', score: 45, event: 'Regular transaction pattern' }
];

export function UserManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [bulkAction, setBulkAction] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    const matchesRisk = riskFilter === 'all' || user.riskLevel === riskFilter;
    
    return matchesSearch && matchesStatus && matchesRisk;
  });

  const handleUserSelection = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUsers([...selectedUsers, userId]);
    } else {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(filteredUsers.map(user => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedUsers.length === 0) {
      toast({
        title: "Selection Required",
        description: "Please select users and an action.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Bulk Action Completed",
      description: `${bulkAction} applied to ${selectedUsers.length} users.`,
    });

    setSelectedUsers([]);
    setBulkAction('');
    setIsLoading(false);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'suspended': return 'secondary';
      case 'blocked': return 'destructive';
      default: return 'default';
    }
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'secondary';
      case 'critical': return 'destructive';
      default: return 'default';
    }
  };

  const getVerificationBadgeColor = (status: string) => {
    switch (status) {
      case 'verified': return 'default';
      case 'pending': return 'secondary';
      case 'failed': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="w-8 h-8 text-primary" />
            User Management
          </h1>
          <p className="text-muted-foreground">Manage user accounts, permissions, and security settings</p>
        </div>
        <Button>
          <Download className="w-4 h-4 mr-2" />
          Export Users
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search Users</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="search"
                  placeholder="Name, email, or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button variant="outline">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div>
              <Label>Status Filter</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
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
                  <SelectItem value="low">Low Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                  <SelectItem value="critical">Critical Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Advanced Filters</Label>
              <Button variant="outline" className="w-full">
                <Filter className="w-4 h-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="font-medium">{selectedUsers.length} users selected</span>
                <Select value={bulkAction} onValueChange={setBulkAction}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="suspend">Suspend Users</SelectItem>
                    <SelectItem value="activate">Activate Users</SelectItem>
                    <SelectItem value="block">Block Users</SelectItem>
                    <SelectItem value="reset-password">Reset Passwords</SelectItem>
                    <SelectItem value="send-verification">Send Verification</SelectItem>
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

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>User ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Registration Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Risk Level</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedUsers.includes(user.id)}
                      onCheckedChange={(checked) => 
                        handleUserSelection(user.id, checked as boolean)
                      }
                    />
                  </TableCell>
                  <TableCell className="font-medium">{user.id}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.registrationDate}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeColor(user.status)}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRiskBadgeColor(user.riskLevel)}>
                      {user.riskLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedUser(user)}
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <MoreVertical className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* User Detail Dialog */}
      {selectedUser && (
        <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>User Details - {selectedUser.name}</DialogTitle>
              <DialogDescription>
                Comprehensive user profile and activity information
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                <TabsTrigger value="risk">Risk Assessment</TabsTrigger>
                <TabsTrigger value="permissions">Permissions</TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>User ID</Label>
                        <p className="text-sm text-muted-foreground">{selectedUser.id}</p>
                      </div>
                      <div>
                        <Label>Full Name</Label>
                        <p className="text-sm text-muted-foreground">{selectedUser.name}</p>
                      </div>
                      <div>
                        <Label>Email</Label>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                          <Mail className="w-3 h-3 text-muted-foreground" />
                        </div>
                      </div>
                      <div>
                        <Label>Phone</Label>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground">{selectedUser.phone}</p>
                          <Phone className="w-3 h-3 text-muted-foreground" />
                        </div>
                      </div>
                      <div>
                        <Label>Location</Label>
                        <p className="text-sm text-muted-foreground">{selectedUser.location}</p>
                      </div>
                      <div>
                        <Label>Registration Date</Label>
                        <p className="text-sm text-muted-foreground">{selectedUser.registrationDate}</p>
                      </div>
                      <div>
                        <Label>Account Status</Label>
                        <Badge variant={getStatusBadgeColor(selectedUser.status)}>
                          {selectedUser.status}
                        </Badge>
                      </div>
                      <div>
                        <Label>Verification Status</Label>
                        <Badge variant={getVerificationBadgeColor(selectedUser.verificationStatus)}>
                          {selectedUser.verificationStatus}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Account Controls</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline">Reset Password</Button>
                      <Button variant="outline">Send Verification Email</Button>
                      <Button variant="outline">Suspend Account</Button>
                      <Button variant="destructive">Block Account</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="transactions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{selectedUser.totalTransactions}</div>
                          <div className="text-sm text-muted-foreground">Total Transactions</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">${selectedUser.totalAmount.toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">Total Amount</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold">${(selectedUser.totalAmount / selectedUser.totalTransactions).toFixed(2)}</div>
                          <div className="text-sm text-muted-foreground">Average Transaction</div>
                        </div>
                      </div>
                      
                      <div className="border-t pt-4">
                        <Label className="text-sm font-medium">Recent Transactions</Label>
                        <p className="text-sm text-muted-foreground mt-1">
                          Transaction details would be displayed here with filtering options
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="risk" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Risk Assessment Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[300px]">
                      <div className="space-y-3">
                        {riskAssessmentHistory.map((assessment, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="font-medium">{assessment.event}</h4>
                                <Badge variant={assessment.score >= 80 ? 'destructive' : assessment.score >= 60 ? 'secondary' : 'default'}>
                                  {assessment.score}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">{assessment.date}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="permissions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>User Permissions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Transaction Limits</Label>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <div>Daily: $5,000</div>
                            <div>Monthly: $50,000</div>
                            <div>Single: $2,500</div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Account Features</Label>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <div>✓ Online Banking</div>
                            <div>✓ Mobile App</div>
                            <div>✓ International Transfers</div>
                          </div>
                        </div>
                      </div>
                      <Button>Update Permissions</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedUser(null)}>
                Close
              </Button>
              <Button>Save Changes</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}