// pages/api-test.js
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function APITestPage() {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const API_BASE = 'http://localhost:5000';

  // Test endpoints
  const endpoints = [
    { method: 'GET', path: '/ping', name: 'Server Ping' },
    { method: 'GET', path: '/ai/status', name: 'AI Status' },
    { method: 'POST', path: '/ai/predict', name: 'AI Predict', body: { V1: 0.1, V2: -0.2, V3: 0.3, V4: -0.4, V5: 0.5, V6: -0.6, V7: 0.7, V8: -0.8, V9: 0.9, V10: -1.0, V11: 1.1, V12: -1.2, V13: 1.3, V14: -1.4, V15: 1.5, V16: -1.6, V17: 1.7, V18: -1.8, V19: 1.9, V20: -2.0, V21: 2.1, V22: -2.2, V23: 2.3, V24: -2.4, V25: 2.5, V26: -2.6, V27: 2.7, V28: -2.8, Amount: 100.00 } },
    { method: 'GET', path: '/alerts', name: 'Get Alerts' },
    { method: 'POST', path: '/alerts', name: 'Create Alert', body: { transaction_id: 1, alert_type: 'suspicious', message: 'Test alert' } },
    { method: 'GET', path: '/users', name: 'Get Users' },
    { method: 'POST', path: '/users', name: 'Create User', body: { username: 'testuser', email: 'test@example.com', password_hash: 'hashedpassword' } },
    { method: 'GET', path: '/users/1', name: 'Get User (ID: 1)' },
    { method: 'PUT', path: '/users/1', name: 'Update User (ID: 1)', body: { username: 'updateduser', email: 'updated@example.com' } },
    { method: 'GET', path: '/transactions', name: 'Get Transactions' },
    { method: 'POST', path: '/transactions', name: 'Create Transaction', body: { user_id: 1, amount: 50.00, v1: 0.1, v2: -0.2, v3: 0.3, v4: -0.4, v5: 0.5, v6: -0.6, v7: 0.7, v8: -0.8, v9: 0.9, v10: -1.0, v11: 1.1, v12: -1.2, v13: 1.3, v14: -1.4, v15: 1.5, v16: -1.6, v17: 1.7, v18: -1.8, v19: 1.9, v20: -2.0, v21: 2.1, v22: -2.2, v23: 2.3, v24: -2.4, v25: 2.5, v26: -2.6, v27: 2.7, v28: -2.8, is_fraudulent: false } },
  ];

  const testEndpoint = async (endpoint) => {
    setLoading(prev => ({ ...prev, [endpoint.name]: true }));
    try {
      const options = {
        method: endpoint.method,
        headers: { 'Content-Type': 'application/json' },
      };
      
      if (endpoint.body) {
        options.body = JSON.stringify(endpoint.body);
      }
      
      const response = await fetch(`${API_BASE}${endpoint.path}`, options);
      const data = await response.json();
      
      setResults(prev => ({
        ...prev,
        [endpoint.name]: {
          status: response.status,
          statusText: response.statusText,
          data: data
        }
      }));
    } catch (error) {
      setResults(prev => ({
        ...prev,
        [endpoint.name]: {
          status: 'Error',
          statusText: error.message,
          data: null
        }
      }));
    } finally {
      setLoading(prev => ({ ...prev, [endpoint.name]: false }));
    }
  };

  const testAllEndpoints = async () => {
    for (const endpoint of endpoints) {
      await testEndpoint(endpoint);
    }
  };

  useEffect(() => {
    // Test server ping on page load
    testEndpoint(endpoints[0]);
  }, []);

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">API Connectivity Test</h1>
        <p className="text-gray-600">Test all your Flask API endpoints from one place</p>
      </div>

      <div className="mb-6">
        <Button onClick={testAllEndpoints} className="mr-4">
          Test All Endpoints
        </Button>
        <Badge variant="outline" className="text-sm">
          Server: {API_BASE}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {endpoints.map((endpoint) => (
          <Card key={endpoint.name} className="shadow-sm">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg">{endpoint.name}</CardTitle>
                  <CardDescription>
                    {endpoint.method} {endpoint.path}
                  </CardDescription>
                </div>
                <Button 
                  onClick={() => testEndpoint(endpoint)} 
                  disabled={loading[endpoint.name]}
                  size="sm"
                >
                  {loading[endpoint.name] ? 'Testing...' : 'Test'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {results[endpoint.name] && (
                <div className="space-y-2">
                  <div className="flex items-center">
                    <span className="font-medium mr-2">Status:</span>
                    <Badge variant={results[endpoint.name].status === 200 ? 'default' : 'destructive'}>
                      {results[endpoint.name].status} {results[endpoint.name].statusText}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium">Response:</span>
                    <pre className="bg-gray-100 p-3 rounded mt-1 text-xs overflow-auto max-h-40">
                      {JSON.stringify(results[endpoint.name].data, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
