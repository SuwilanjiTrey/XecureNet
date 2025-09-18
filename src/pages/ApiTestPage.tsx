// src/pages/ApiTestPage.tsx
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, TestTube, UserPlus, Users, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

// Type definitions
interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface Transaction {
  id: number;
  user_id: number;
  amount: string;
  created_at: string;
}

interface ApiEndpoint {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description?: string;
  body?: any;
  requiresUser?: boolean;
  requiresTransaction?: boolean;
}

interface TestResult {
  status: number | string;
  statusText: string;
  data: any;
  error?: string;
}

interface EndpointTest {
  endpoint: ApiEndpoint;
  result?: TestResult;
  loading: boolean;
}

interface ApiTestPageProps {
  onBack: () => void;
}

const ApiTestPage = ({ onBack }: ApiTestPageProps) => {
 const navigate = useNavigate(); // Add this
  const API_BASE = 'http://localhost:5000';
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedTransactionId, setSelectedTransactionId] = useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  
  // Define all API endpoints to test
  const apiEndpoints: ApiEndpoint[] = [
    // System endpoints
    { id: 'ping', name: 'Server Ping', method: 'GET', path: '/ping', description: 'Check if server is running' },
    
    // User endpoints
    { id: 'users-create', name: 'Create User', method: 'POST', path: '/users', description: 'Create a new user' },
    { id: 'users-get', name: 'Get Users', method: 'GET', path: '/users', description: 'Retrieve all users' },
    { id: 'users-get-id', name: 'Get User', method: 'GET', path: '/users/{id}', description: 'Get user by ID', requiresUser: true },
    { 
      id: 'users-update', 
      name: 'Update User', 
      method: 'PUT', 
      path: '/users/{id}', 
      description: 'Update user by ID',
      requiresUser: true,
      body: { username: 'updateduser', email: 'updated@example.com' } 
    },
    { id: 'users-delete', name: 'Delete User', method: 'DELETE', path: '/users/{id}', description: 'Delete user by ID', requiresUser: true },
    
    // Transaction endpoints
    { 
      id: 'transactions-create', 
      name: 'Create Transaction', 
      method: 'POST', 
      path: '/transactions', 
      description: 'Create a new transaction',
      requiresUser: true,
      body: { 
        amount: 50.00, 
        v1: 0.1, v2: -0.2, v3: 0.3, v4: -0.4, v5: 0.5, v6: -0.6, v7: 0.7, v8: -0.8, 
        v9: 0.9, v10: -1.0, v11: 1.1, v12: -1.2, v13: 1.3, v14: -1.4, v15: 1.5, 
        v16: -1.6, v17: 1.7, v18: -1.8, v19: 1.9, v20: -2.0, v21: 2.1, v22: -2.2, 
        v23: 2.3, v24: -2.4, v25: 2.5, v26: -2.6, v27: 2.7, v28: -2.8, is_fraud: false 
      } 
    },
    { id: 'transactions-get', name: 'Get Transactions', method: 'GET', path: '/transactions', description: 'Retrieve all transactions' },
    
    // Alert endpoints
    { 
      id: 'alerts-create', 
      name: 'Create Alert', 
      method: 'POST', 
      path: '/alerts', 
      description: 'Create a new alert',
      requiresTransaction: true,
      body: { alert_type: 'suspicious', message: 'Test alert' } 
    },
    { id: 'alerts-get', name: 'Get Alerts', method: 'GET', path: '/alerts', description: 'Retrieve all alerts' },
    
    // AI endpoints
    { id: 'ai-status', name: 'AI Status', method: 'GET', path: '/ai/status', description: 'Check AI model status' },
    { 
      id: 'ai-predict', 
      name: 'AI Predict', 
      method: 'POST', 
      path: '/ai/predict', 
      description: 'Test fraud prediction',
      body: { 
        V1: 0.1, V2: -0.2, V3: 0.3, V4: -0.4, V5: 0.5, V6: -0.6, V7: 0.7, V8: -0.8, 
        V9: 0.9, V10: -1.0, V11: 1.1, V12: -1.2, V13: 1.3, V14: -1.4, V15: 1.5, 
        V16: -1.6, V17: 1.7, V18: -1.8, V19: 1.9, V20: -2.0, V21: 2.1, V22: -2.2, 
        V23: 2.3, V24: -2.4, V25: 2.5, V26: -2.6, V27: 2.7, V28: -2.8, Amount: 100.00 
      } 
    },
    
    // New AI endpoints
    { 
      id: 'ai-flag-transaction', 
      name: 'Flag Transaction', 
      method: 'POST', 
      path: '/ai/flag-transaction', 
      description: 'Flag a transaction as suspicious',
      requiresTransaction: true,
      body: { 
        reason: 'Suspicious activity detected'
      } 
    },
    { 
      id: 'ai-block-transaction', 
      name: 'Block Transaction', 
      method: 'POST', 
      path: '/ai/block-transaction', 
      description: 'Block a transaction',
      requiresTransaction: true,
      body: { 
        reason: 'Fraudulent activity detected'
      } 
    },
    { 
      id: 'ai-transaction-report', 
      name: 'Transaction Report', 
      method: 'GET', 
      path: '/ai/report/transaction/{id}', 
      description: 'Generate a transaction report',
      requiresTransaction: true
    },
    { 
      id: 'ai-user-report', 
      name: 'User Report', 
      method: 'GET', 
      path: '/ai/report/user/{id}', 
      description: 'Generate a user report',
      requiresUser: true
    },
    { 
      id: 'ai-training-data', 
      name: 'Training Data', 
      method: 'GET', 
      path: '/ai/analytics/training-data', 
      description: 'Get training data for model regression'
    },
    { 
      id: 'ai-raise-alert', 
      name: 'Raise Alert', 
      method: 'POST', 
      path: '/ai/raise-alert', 
      description: 'Raise an alert for a customer',
      requiresUser: true,
      requiresTransaction: true,
      body: { 
        alert_type: 'security',
        message: 'Suspicious activity detected',
        severity: 'high'
      } 
    },
    { 
      id: 'ai-audit-logs', 
      name: 'Audit Logs', 
      method: 'GET', 
      path: '/ai/audit-logs', 
      description: 'Get audit logs for admin'
    },
  ];

  // State for endpoint tests
  const [endpointTests, setEndpointTests] = useState<EndpointTest[]>(
    apiEndpoints.map(endpoint => ({
      endpoint,
      loading: false
    }))
  );

  // State for custom endpoint testing
  const [customEndpoint, setCustomEndpoint] = useState({
    method: 'GET' as 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: '',
    body: ''
  });
  const [customResult, setCustomResult] = useState<TestResult | null>(null);
  const [customLoading, setCustomLoading] = useState(false);

  // Fetch users from the API
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await fetch(`${API_BASE}/users`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
        if (data.length > 0 && !selectedUserId) {
          setSelectedUserId(data[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch transactions for the selected user
  const fetchTransactions = async () => {
    if (!selectedUserId) return;
    
    setLoadingTransactions(true);
    try {
      const response = await fetch(`${API_BASE}/transactions`);
      if (response.ok) {
        const data = await response.json();
        const userTransactions = data.filter((t: Transaction) => t.user_id === selectedUserId);
        setTransactions(userTransactions);
        if (userTransactions.length > 0 && !selectedTransactionId) {
          setSelectedTransactionId(userTransactions[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoadingTransactions(false);
    }
  };

  // Create a test user
  const createTestUser = async () => {
    try {
      const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: `testuser_${Date.now()}`,
          email: `test_${Date.now()}@example.com`,
          password_hash: 'hashedpassword'
        })
      });
      
      if (response.ok) {
        await fetchUsers(); // Refresh the user list
      } else {
        const data = await response.json();
        console.error('Failed to create test user:', data);
      }
    } catch (error) {
      console.error('Error creating test user:', error);
    }
  };

  // Test a specific endpoint
  const testEndpoint = async (endpointId: string) => {
    const endpoint = apiEndpoints.find(e => e.id === endpointId);
    if (!endpoint) return;

    // Check if endpoint requires a user but none is selected
    if (endpoint.requiresUser && !selectedUserId) {
      setEndpointTests(prev => 
        prev.map(test => 
          test.endpoint.id === endpointId 
            ? { 
                ...test, 
                loading: false, 
                result: {
                  status: 'Error',
                  statusText: 'No user selected',
                  data: null,
                  error: 'Please select a user first'
                }
              } 
            : test
        )
      );
      return;
    }

    // Check if endpoint requires a transaction but none is selected
    if (endpoint.requiresTransaction && !selectedTransactionId) {
      setEndpointTests(prev => 
        prev.map(test => 
          test.endpoint.id === endpointId 
            ? { 
                ...test, 
                loading: false, 
                result: {
                  status: 'Error',
                  statusText: 'No transaction selected',
                  data: null,
                  error: 'Please select a transaction first'
                }
              } 
            : test
        )
      );
      return;
    }

    setEndpointTests(prev => 
      prev.map(test => 
        test.endpoint.id === endpointId 
          ? { ...test, loading: true } 
          : test
      )
    );

    try {
      // Build the actual path by replacing placeholders
      let actualPath = endpoint.path;
      if (endpoint.requiresUser) {
        actualPath = actualPath.replace('{id}', selectedUserId!.toString());
      }
      if (endpoint.requiresTransaction) {
        actualPath = actualPath.replace('{id}', selectedTransactionId!.toString());
      }

      let body = endpoint.body;
      
      // If this endpoint requires a user, update the body with the selected user ID
      if (endpoint.requiresUser && selectedUserId) {
        if (endpoint.id === 'transactions-create') {
          body = { ...endpoint.body, user_id: selectedUserId };
        } else if (endpoint.id === 'ai-raise-alert') {
          body = { ...endpoint.body, user_id: selectedUserId };
        }
      }
      
      // If this endpoint requires a transaction, update the body with the selected transaction ID
      if (endpoint.requiresTransaction && selectedTransactionId) {
        if (endpoint.id === 'alerts-create') {
          body = { ...endpoint.body, transaction_id: selectedTransactionId };
        } else if (endpoint.id === 'ai-flag-transaction' || endpoint.id === 'ai-block-transaction') {
          body = { ...endpoint.body, transaction_id: selectedTransactionId, user_id: selectedUserId };
        } else if (endpoint.id === 'ai-raise-alert') {
          body = { ...endpoint.body, transaction_id: selectedTransactionId };
        }
      }

      const options: RequestInit = {
        method: endpoint.method,
        headers: { 'Content-Type': 'application/json' },
      };
      
      if (body) {
        options.body = JSON.stringify(body);
      }
      
      const response = await fetch(`${API_BASE}${actualPath}`, options);
      const data = await response.json();
      
      setEndpointTests(prev => 
        prev.map(test => 
          test.endpoint.id === endpointId 
            ? { 
                ...test, 
                loading: false, 
                result: {
                  status: response.status,
                  statusText: response.statusText,
                  data
                }
              } 
            : test
        )
      );

      // If we created a transaction, refresh the transaction list
      if (endpoint.id === 'transactions-create' && response.status === 201) {
        fetchTransactions();
      }
    } catch (error) {
      setEndpointTests(prev => 
        prev.map(test => 
          test.endpoint.id === endpointId 
            ? { 
                ...test, 
                loading: false, 
                result: {
                  status: 'Error',
                  statusText: error instanceof Error ? error.message : 'Unknown error',
                  data: null,
                  error: error instanceof Error ? error.message : 'Unknown error'
                }
              } 
            : test
        )
      );
    }
  };

  // Test all endpoints
  const testAllEndpoints = async () => {
    for (const endpoint of apiEndpoints) {
      await testEndpoint(endpoint.id);
    }
  };

  // Test custom endpoint
  const testCustomEndpoint = async () => {
    if (!customEndpoint.path) return;
    
    setCustomLoading(true);
    try {
      const options: RequestInit = {
        method: customEndpoint.method,
        headers: { 'Content-Type': 'application/json' },
      };
      
      if (customEndpoint.body && (customEndpoint.method === 'POST' || customEndpoint.method === 'PUT')) {
        options.body = customEndpoint.body;
      }
      
      const response = await fetch(`${API_BASE}${customEndpoint.path}`, options);
      const data = await response.json();
      
      setCustomResult({
        status: response.status,
        statusText: response.statusText,
        data
      });
    } catch (error) {
      setCustomResult({
        status: 'Error',
        statusText: error instanceof Error ? error.message : 'Unknown error',
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setCustomLoading(false);
    }
  };

  // Initialize data on component mount
  useEffect(() => {
    fetchUsers();
    testEndpoint('ping');
  }, []);

  // Fetch transactions when user selection changes
  useEffect(() => {
    if (selectedUserId) {
      fetchTransactions();
    }
  }, [selectedUserId]);

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Add back button at the top */}
      <div className="mb-6">
        <Button onClick={onBack} variant="outline" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
	 
         

        <div className="flex items-center space-x-2">
          <TestTube className="h-6 w-6 text-purple-600" />
          <h1 className="text-3xl font-bold">API Connectivity Test</h1>
        </div>

	 <Button 
            onClick={() => navigate('/ai-workflow-test')} 
            variant="outline" 
            className="flex items-center"
          >
            <Shield className="mr-2 h-4 w-4" />
            AI Workflow Test
          </Button>
        <p className="text-gray-600">Test all your Flask API endpoints from one place</p>
      </div>

      {/* User and Transaction Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5" />
            Test Data Selection
          </CardTitle>
          <CardDescription>
            Select a user and transaction to use for testing endpoints that require them
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Select User</label>
              <div className="flex space-x-2">
                <Select 
                  value={selectedUserId?.toString() || ''} 
                  onValueChange={(value) => setSelectedUserId(parseInt(value))}
                  disabled={loadingUsers}
                >
                  <SelectTrigger className="flex-1">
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
                <Button onClick={createTestUser} variant="outline" size="sm" disabled={loadingUsers}>
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1 block">Select Transaction</label>
              <Select 
                value={selectedTransactionId?.toString() || ''} 
                onValueChange={(value) => setSelectedTransactionId(parseInt(value))}
                disabled={loadingTransactions || !selectedUserId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a transaction" />
                </SelectTrigger>
                <SelectContent>
                  {transactions.map(transaction => (
                    <SelectItem key={transaction.id} value={transaction.id.toString()}>
                      ${transaction.amount} - {transaction.created_at}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <Badge variant="outline">
              Selected User: {selectedUserId ? users.find(u => u.id === selectedUserId)?.username || 'Unknown' : 'None'}
            </Badge>
            <Badge variant="outline">
              Selected Transaction: {selectedTransactionId ? `$${transactions.find(t => t.id === selectedTransactionId)?.amount || 'Unknown'}` : 'None'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="endpoints" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="endpoints">Predefined Endpoints</TabsTrigger>
          <TabsTrigger value="custom">Custom Endpoint</TabsTrigger>
        </TabsList>
        
        <TabsContent value="endpoints" className="space-y-4">
          <div className="flex justify-between items-center mb-6">
            <Badge variant="outline" className="text-sm">
              Server: {API_BASE}
            </Badge>
            <Button onClick={testAllEndpoints}>
              Test All Endpoints
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {endpointTests.map((test) => (
              <Card key={test.endpoint.id} className="shadow-sm">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{test.endpoint.name}</CardTitle>
                      <CardDescription>{test.endpoint.description}</CardDescription>
                      <div className="mt-2 flex items-center space-x-2">
                        <Badge variant={test.endpoint.method === 'GET' ? 'default' : 'secondary'}>
                          {test.endpoint.method}
                        </Badge>
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                          {test.endpoint.path}
                        </code>
                        {test.endpoint.requiresUser && (
                          <Badge variant="outline" className="text-xs">
                            Requires User
                          </Badge>
                        )}
                        {test.endpoint.requiresTransaction && (
                          <Badge variant="outline" className="text-xs">
                            Requires Transaction
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button 
                      onClick={() => testEndpoint(test.endpoint.id)} 
                      disabled={test.loading || (test.endpoint.requiresUser && !selectedUserId) || (test.endpoint.requiresTransaction && !selectedTransactionId)}
                      size="sm"
                    >
                      {test.loading ? 'Testing...' : 'Test'}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {test.result && (
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <span className="font-medium mr-2">Status:</span>
                        <Badge variant={
                          typeof test.result.status === 'number' && test.result.status === 200 ? 'default' : 'destructive'
                        }>
                          {test.result.status} {test.result.statusText}
                        </Badge>
                      </div>
                      
                      {test.result.error && (
                        <div className="text-red-500 text-sm">
                          Error: {test.result.error}
                        </div>
                      )}
                      
                      <div>
                        <span className="font-medium">Response:</span>
                        <pre className="bg-gray-100 p-3 rounded mt-1 text-xs overflow-auto max-h-40">
                          {JSON.stringify(test.result.data, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="custom" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Test Custom Endpoint</CardTitle>
              <CardDescription>
                Enter a custom endpoint path to test
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">HTTP Method</label>
                  <select 
                    value={customEndpoint.method}
                    onChange={(e) => setCustomEndpoint({...customEndpoint, method: e.target.value as any})}
                    className="w-full p-2 border rounded"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">Endpoint Path</label>
                  <Input 
                    placeholder="/api/v1/endpoint"
                    value={customEndpoint.path}
                    onChange={(e) => setCustomEndpoint({...customEndpoint, path: e.target.value})}
                  />
                </div>
              </div>
              
              {(customEndpoint.method === 'POST' || customEndpoint.method === 'PUT') && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Request Body (JSON)</label>
                  <Textarea 
                    placeholder='{"key": "value"}'
                    value={customEndpoint.body}
                    onChange={(e) => setCustomEndpoint({...customEndpoint, body: e.target.value})}
                    rows={4}
                  />
                </div>
              )}
              
              <Button 
                onClick={testCustomEndpoint} 
                disabled={!customEndpoint.path || customLoading}
              >
                {customLoading ? 'Testing...' : 'Test Endpoint'}
              </Button>
            </CardContent>
          </Card>
          
          {customResult && (
            <Card>
              <CardHeader>
                <CardTitle>Response</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <span className="font-medium mr-2">Status:</span>
                    <Badge variant={
                      typeof customResult.status === 'number' && customResult.status === 200 ? 'default' : 'destructive'
                    }>
                      {customResult.status} {customResult.statusText}
                    </Badge>
                  </div>
                  
                  {customResult.error && (
                    <div className="text-red-500 text-sm">
                      Error: {customResult.error}
                    </div>
                  )}
                  
                  <div>
                    <span className="font-medium">Response:</span>
                    <pre className="bg-gray-100 p-3 rounded mt-1 text-xs overflow-auto max-h-96">
                      {JSON.stringify(customResult.data, null, 2)}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ApiTestPage;