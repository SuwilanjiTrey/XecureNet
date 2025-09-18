// src/pages/AIWorkflowTestPage.tsx
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Shield, AlertTriangle, FileText, Play, RotateCcw, CheckCircle, XCircle, BarChart3, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Transaction {
  id?: number;
  user_id: number;
  amount: string;
  currency: string;
  merchant_category?: string;
  timestamp?: string;
  is_fraud: number;
  risk_score: number;
  v1: number;
  v2: number;
  v3: number;
  v4: number;
  v5: number;
  v6: number;
  v7: number;
  v8: number;
  v9: number;
  v10: number;
  v11: number;
  v12: number;
  v13: number;
  v14: number;
  v15: number;
  v16: number;
  v17: number;
  v18: number;
  v19: number;
  v20: number;
  v21: number;
  v22: number;
  v23: number;
  v24: number;
  v25: number;
  v26: number;
  v27: number;
  v28: number;
  actual_fraud?: boolean; // For testing purposes, we'll know the actual fraud status
}

interface Alert {
  id: number;
  transaction_id: number;
  alert_type: string;
  message: string;
  timestamp: string;
}

interface Report {
  transaction: Transaction;
  alerts: Alert[];
  risk_assessment: {
    score: number;
    category: string;
    factors: string[];
  };
  generated_at: string;
}

interface SimulationResult {
  transaction: Transaction;
  prediction: {
    fraudulent: boolean;
    message: string;
  };
  action: {
    success: boolean;
    message: string;
    alert_id?: number;
  };
  timestamp: string;
  correct_prediction?: boolean; // For evaluation
}

interface PerformanceMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  true_positives: number;
  false_positives: number;
  true_negatives: number;
  false_negatives: number;
}

const API_BASE = 'http://localhost:5000';

// Merchant categories with associated risk levels
const MERCHANT_CATEGORIES = [
  { name: 'Retail', risk_factor: 0.3 },
  { name: 'Food & Dining', risk_factor: 0.1 },
  { name: 'Gas Station', risk_factor: 0.2 },
  { name: 'Entertainment', risk_factor: 0.4 },
  { name: 'Travel', risk_factor: 0.6 },
  { name: 'Electronics', risk_factor: 0.7 },
  { name: 'Jewelry', risk_factor: 0.8 },
  { name: 'Online Gaming', risk_factor: 0.9 }
];

// Generate realistic random transaction data
const generateRealisticTransaction = (userId: number, isFraudulent?: boolean): Transaction => {
  // Determine if this should be fraudulent (30% chance if not specified)
  const actualFraud = isFraudulent !== undefined ? isFraudulent : Math.random() < 0.3;
  
  // Select merchant category based on fraud status
  let category;
  if (actualFraud) {
    // Fraudulent transactions more likely in high-risk categories
    const highRiskCategories = MERCHANT_CATEGORIES.filter(c => c.risk_factor > 0.5);
    category = highRiskCategories[Math.floor(Math.random() * highRiskCategories.length)];
  } else {
    // Genuine transactions more likely in low-risk categories
    const lowRiskCategories = MERCHANT_CATEGORIES.filter(c => c.risk_factor <= 0.5);
    category = lowRiskCategories[Math.floor(Math.random() * lowRiskCategories.length)];
  }
  
  // Generate amount based on fraud status
  let amount;
  if (actualFraud) {
    // Fraudulent transactions often have unusual amounts
    amount = Math.random() < 0.7 
      ? Math.floor(Math.random() * 50) + 1  // Small test transactions
      : Math.floor(Math.random() * 900) + 100;  // Large unusual amounts
  } else {
    // Genuine transactions have more typical amounts
    amount = Math.floor(Math.random() * 150) + 10;
  }
  
  // Generate V1-V28 features with patterns that might indicate fraud
  const features = Array(28).fill(0).map(() => (Math.random() - 0.5) * 4);
  
  // For fraudulent transactions, introduce some patterns
  if (actualFraud) {
    // Make some features more extreme
    for (let i = 0; i < 5; i++) {
      const index = Math.floor(Math.random() * 28);
      features[index] = (Math.random() - 0.5) * 8; // Wider range
    }
  }
  
  return {
    user_id: userId,
    amount: amount.toFixed(2),
    currency: 'USD',
    merchant_category: category.name,
    is_fraud: 0, // Will be set by the system
    risk_score: 0, // Will be set by the system
    v1: features[0],
    v2: features[1],
    v3: features[2],
    v4: features[3],
    v5: features[4],
    v6: features[5],
    v7: features[6],
    v8: features[7],
    v9: features[8],
    v10: features[9],
    v11: features[10],
    v12: features[11],
    v13: features[12],
    v14: features[13],
    v15: features[14],
    v16: features[15],
    v17: features[16],
    v18: features[17],
    v19: features[18],
    v20: features[19],
    v21: features[20],
    v22: features[21],
    v23: features[22],
    v24: features[23],
    v25: features[24],
    v26: features[25],
    v27: features[26],
    v28: features[27],
    actual_fraud: actualFraud // For testing purposes
  };
};

interface AIWorkflowTestPageProps {
  onBack: () => void;
}

const AIWorkflowTestPage = ({ onBack }: AIWorkflowTestPageProps) => {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [workflowStep, setWorkflowStep] = useState(0);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [prediction, setPrediction] = useState<any>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [simulationResults, setSimulationResults] = useState<SimulationResult[]>([]);
  const [simulationCount, setSimulationCount] = useState(50);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [batchResults, setBatchResults] = useState<any[]>([]);

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch users from the API
  const fetchUsers = async () => {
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
    }
  };

  // Create a transaction
  const createTransaction = async (transactionData: Transaction) => {
    try {
      const response = await fetch(`${API_BASE}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionData)
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.id;
      }
      return null;
    } catch (error) {
      console.error('Error creating transaction:', error);
      return null;
    }
  };

  // Predict fraud
  const predictFraud = async (transactionData: Transaction) => {
    try {
      const response = await fetch(`${API_BASE}/ai/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          V1: transactionData.v1,
          V2: transactionData.v2,
          V3: transactionData.v3,
          V4: transactionData.v4,
          V5: transactionData.v5,
          V6: transactionData.v6,
          V7: transactionData.v7,
          V8: transactionData.v8,
          V9: transactionData.v9,
          V10: transactionData.v10,
          V11: transactionData.v11,
          V12: transactionData.v12,
          V13: transactionData.v13,
          V14: transactionData.v14,
          V15: transactionData.v15,
          V16: transactionData.v16,
          V17: transactionData.v17,
          V18: transactionData.v18,
          V19: transactionData.v19,
          V20: transactionData.v20,
          V21: transactionData.v21,
          V22: transactionData.v22,
          V23: transactionData.v23,
          V24: transactionData.v24,
          V25: transactionData.v25,
          V26: transactionData.v26,
          V27: transactionData.v27,
          V28: transactionData.v28,
          Amount: parseFloat(transactionData.amount)
        })
      });
      
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Error predicting fraud:', error);
      return null;
    }
  };

  // Flag or block transaction based on prediction
  const takeActionOnTransaction = async (transactionId: number, isFraudulent: boolean) => {
    try {
      const action = isFraudulent ? 'block' : 'flag';
      const reason = isFraudulent ? 'Fraudulent activity detected' : 'Suspicious activity detected';
      
      const response = await fetch(`${API_BASE}/ai/${action}-transaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: transactionId,
          reason,
          user_id: selectedUserId
        })
      });
      
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Error taking action on transaction:', error);
      return null;
    }
  };

  // Generate transaction report
  const generateTransactionReport = async (transactionId: number) => {
    try {
      const response = await fetch(`${API_BASE}/ai/report/transaction/${transactionId}`);
      if (response.ok) {
        return await response.json();
      }
      return null;
    } catch (error) {
      console.error('Error generating transaction report:', error);
      return null;
    }
  };

  // Get alerts for a transaction
  const getTransactionAlerts = async (transactionId: number) => {
    try {
      const response = await fetch(`${API_BASE}/alerts`);
      if (response.ok) {
        const allAlerts = await response.json();
        return allAlerts.filter((alert: Alert) => alert.transaction_id === transactionId);
      }
      return [];
    } catch (error) {
      console.error('Error getting alerts:', error);
      return [];
    }
  };

  // Run the complete workflow for a single transaction
  const runWorkflow = async () => {
    if (!selectedUserId) {
      alert('Please select a user first');
      return;
    }

    setLoading(true);
    setWorkflowStep(0);
    setTransaction(null);
    setPrediction(null);
    setAlerts([]);
    setReport(null);

    try {
      // Step 1: Generate and create transaction
      setWorkflowStep(1);
      const transactionData = generateRealisticTransaction(selectedUserId);
      const transactionId = await createTransaction(transactionData);
      
      if (!transactionId) {
        throw new Error('Failed to create transaction');
      }

      // Get the created transaction details
      const transactionResponse = await fetch(`${API_BASE}/transactions`);
      if (transactionResponse.ok) {
        const transactions = await transactionResponse.json();
        const createdTransaction = transactions.find((t: Transaction) => t.id === transactionId);
        setTransaction(createdTransaction);
      }

      // Step 2: Predict fraud
      setWorkflowStep(2);
      const predictionResult = await predictFraud(transactionData);
      setPrediction(predictionResult);

      if (!predictionResult) {
        throw new Error('Failed to predict fraud');
      }

      // Step 3: Take action based on prediction
      setWorkflowStep(3);
      const actionResult = await takeActionOnTransaction(transactionId, predictionResult.fraudulent);
      
      if (!actionResult) {
        throw new Error('Failed to take action on transaction');
      }

      // Step 4: Generate report
      setWorkflowStep(4);
      const reportResult = await generateTransactionReport(transactionId);
      setReport(reportResult);

      // Step 5: Get alerts
      setWorkflowStep(5);
      const transactionAlerts = await getTransactionAlerts(transactionId);
      setAlerts(transactionAlerts);

      // Add to simulation results
      const correctPrediction = predictionResult.fraudulent === transactionData.actual_fraud;
      setSimulationResults(prev => [
        ...prev,
        {
          transaction: { ...transactionData, id: transactionId },
          prediction: predictionResult,
          action: actionResult,
          timestamp: new Date().toISOString(),
          correct_prediction: correctPrediction
        }
      ]);
    } catch (error) {
      console.error('Workflow error:', error);
      alert(`Error in workflow: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  // Calculate performance metrics
  const calculatePerformanceMetrics = (results: SimulationResult[]): PerformanceMetrics => {
    let truePositives = 0;
    let falsePositives = 0;
    let trueNegatives = 0;
    let falseNegatives = 0;

    results.forEach(result => {
      if (result.correct_prediction !== undefined) {
        if (result.prediction.fraudulent && result.transaction.actual_fraud) {
          truePositives++;
        } else if (result.prediction.fraudulent && !result.transaction.actual_fraud) {
          falsePositives++;
        } else if (!result.prediction.fraudulent && !result.transaction.actual_fraud) {
          trueNegatives++;
        } else if (!result.prediction.fraudulent && result.transaction.actual_fraud) {
          falseNegatives++;
        }
      }
    });

    const accuracy = (truePositives + trueNegatives) / results.length;
    const precision = truePositives / (truePositives + falsePositives) || 0;
    const recall = truePositives / (truePositives + falseNegatives) || 0;
    const f1_score = 2 * (precision * recall) / (precision + recall) || 0;

    return {
      accuracy,
      precision,
      recall,
      f1_score,
      true_positives: truePositives,
      false_positives: falsePositives,
      true_negatives: trueNegatives,
      false_negatives: falseNegatives
    };
  };

  // Run multiple simulations with detailed analysis
  const runBatchSimulation = async () => {
    if (!selectedUserId) {
      alert('Please select a user first');
      return;
    }

    setLoading(true);
    const results: SimulationResult[] = [];
    const batchData = [];
    
    try {
      // Generate a mix of genuine and fraudulent transactions
      for (let i = 0; i < simulationCount; i++) {
        // Ensure we have a mix of genuine and fraudulent transactions
        const isFraudulent = i < simulationCount / 3; // 1/3 fraudulent
        
        const transactionData = generateRealisticTransaction(selectedUserId, isFraudulent);
        batchData.push({
          ...transactionData,
          expected_fraud: isFraudulent
        });
      }
      
      setBatchResults(batchData);
      
      // Process each transaction
      for (let i = 0; i < batchData.length; i++) {
        const transactionData = batchData[i];
        
        try {
          // Create transaction
          const transactionId = await createTransaction(transactionData);
          
          if (!transactionId) continue;
          
          // Predict fraud
          const predictionResult = await predictFraud(transactionData);
          
          if (!predictionResult) continue;
          
          // Take action based on prediction
          const actionResult = await takeActionOnTransaction(transactionId, predictionResult.fraudulent);
          
          if (!actionResult) continue;
          
          // Determine if prediction was correct
          const correctPrediction = predictionResult.fraudulent === transactionData.expected_fraud;
          
          // Add to results
          results.push({
            transaction: { ...transactionData, id: transactionId },
            prediction: predictionResult,
            action: actionResult,
            timestamp: new Date().toISOString(),
            correct_prediction: correctPrediction
          });
        } catch (error) {
          console.error(`Error in transaction ${i+1}:`, error);
        }
      }
      
      setSimulationResults(results);
      
      // Calculate performance metrics
      const metrics = calculatePerformanceMetrics(results);
      setPerformanceMetrics(metrics);
    } catch (error) {
      console.error('Batch simulation error:', error);
      alert(`Error in batch simulation: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  // Reset the workflow
  const resetWorkflow = () => {
    setWorkflowStep(0);
    setTransaction(null);
    setPrediction(null);
    setAlerts([]);
    setReport(null);
    setPerformanceMetrics(null);
  };

  // Get risk category based on score
  const getRiskCategory = (score: number) => {
    if (score < 250) return "Low";
    if (score < 500) return "Medium";
    if (score < 750) return "High";
    return "Critical";
  };

  // Prepare data for charts
  const getChartData = () => {
    if (!performanceMetrics) return null;
    
    return [
      { name: 'True Positives', value: performanceMetrics.true_positives },
      { name: 'False Positives', value: performanceMetrics.false_positives },
      { name: 'True Negatives', value: performanceMetrics.true_negatives },
      { name: 'False Negatives', value: performanceMetrics.false_negatives }
    ];
  };

  const getMetricsData = () => {
    if (!performanceMetrics) return [];
    
    return [
      { name: 'Accuracy', value: (performanceMetrics.accuracy * 100).toFixed(2) },
      { name: 'Precision', value: (performanceMetrics.precision * 100).toFixed(2) },
      { name: 'Recall', value: (performanceMetrics.recall * 100).toFixed(2) },
      { name: 'F1 Score', value: (performanceMetrics.f1_score * 100).toFixed(2) }
    ];
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Add back button at the top */}
      <div className="mb-6">
        <Button onClick={onBack} variant="outline" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
        <div className="flex items-center space-x-2">
          <Shield className="h-6 w-6 text-purple-600" />
          <h1 className="text-3xl font-bold">AI Fraud Detection Workflow</h1>
        </div>
        <p className="text-gray-600">Test and validate the AI model's fraud detection capabilities</p>
      </div>

      <Tabs defaultValue="workflow" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="workflow">Single Workflow</TabsTrigger>
          <TabsTrigger value="batch">Batch Simulation</TabsTrigger>
        </TabsList>
        
        <TabsContent value="workflow" className="space-y-6">
          {/* User Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Test Configuration</CardTitle>
              <CardDescription>Select a user to run the workflow simulation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Select User</label>
                  <select 
                    value={selectedUserId || ''} 
                    onChange={(e) => setSelectedUserId(parseInt(e.target.value))}
                    className="w-full p-2 border rounded"
                  >
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.username} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-end space-x-2">
                  <Button 
                    onClick={runWorkflow} 
                    disabled={loading || !selectedUserId}
                    className="flex-1"
                  >
                    {loading ? 'Running...' : 'Run Workflow'}
                    <Play className="ml-2 h-4 w-4" />
                  </Button>
                  <Button onClick={resetWorkflow} variant="outline">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Workflow Steps */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              { title: 'Create Transaction', icon: FileText, step: 1 },
              { title: 'AI Prediction', icon: Shield, step: 2 },
              { title: 'Take Action', icon: AlertTriangle, step: 3 },
              { title: 'Generate Report', icon: FileText, step: 4 },
              { title: 'Raise Alerts', icon: AlertTriangle, step: 5 }
            ].map((step, index) => (
              <Card 
                key={step.title} 
                className={`text-center ${workflowStep >= step.step ? 'border-green-500' : ''}`}
              >
                <CardHeader className="pb-2">
                  <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center ${
                    workflowStep >= step.step ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                  }`}>
                    <step.icon className="h-5 w-5" />
                  </div>
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-sm">{step.title}</CardTitle>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Transaction Details */}
          {transaction && (
            <Card>
              <CardHeader>
                <CardTitle>Transaction Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Amount</p>
                    <p className="font-medium">${transaction.amount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Merchant</p>
                    <p className="font-medium">{transaction.merchant_category || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Risk Score</p>
                    <p className="font-medium">{transaction.risk_score}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Actual Status</p>
                    <Badge variant={transaction.actual_fraud ? 'destructive' : 'default'}>
                      {transaction.actual_fraud ? 'Fraudulent' : 'Genuine'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Prediction */}
          {prediction && (
            <Card>
              <CardHeader>
                <CardTitle>AI Prediction</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    prediction.fraudulent ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                  }`}>
                    {prediction.fraudulent ? <XCircle className="h-6 w-6" /> : <CheckCircle className="h-6 w-6" />}
                  </div>
                  <div>
                    <p className="font-medium">
                      {prediction.fraudulent ? 'Fraudulent Transaction Detected' : 'Genuine Transaction'}
                    </p>
                    <p className="text-sm text-gray-500">{prediction.message}</p>
                  </div>
                  {transaction && (
                    <Badge variant={prediction.fraudulent === transaction.actual_fraud ? 'default' : 'destructive'}>
                      {prediction.fraudulent === transaction.actual_fraud ? 'Correct' : 'Incorrect'} Prediction
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Risk Assessment */}
          {report && (
            <Card>
              <CardHeader>
                <CardTitle>Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-500">Risk Score</p>
                    <p className="text-2xl font-bold">{report.risk_assessment.score}</p>
                    <Badge variant={
                      report.risk_assessment.category === 'Low' ? 'default' :
                      report.risk_assessment.category === 'Medium' ? 'secondary' :
                      report.risk_assessment.category === 'High' ? 'destructive' : 'destructive'
                    }>
                      {report.risk_assessment.category} Risk
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Risk Factors</p>
                    <ul className="list-disc pl-5 text-sm">
                      {report.risk_assessment.factors.map((factor, index) => (
                        <li key={index}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Generated Alerts */}
          {alerts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Generated Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.map(alert => (
                    <div key={alert.id} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">{alert.alert_type}</p>
                        <p className="text-sm text-gray-500">{alert.message}</p>
                      </div>
                      <Badge variant={
                        alert.alert_type === 'blocked' ? 'destructive' :
                        alert.alert_type === 'flagged' ? 'secondary' : 'default'
                      }>
                        {alert.alert_type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="batch" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Batch Simulation</CardTitle>
              <CardDescription>
                Run multiple fraud detection simulations to test model accuracy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end space-x-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Number of Simulations</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="100"
                    value={simulationCount}
                    onChange={(e) => setSimulationCount(parseInt(e.target.value) || 50)}
                    className="w-24 p-2 border rounded"
                  />
                </div>
                <Button 
                  onClick={runBatchSimulation} 
                  disabled={loading || !selectedUserId}
                >
                  {loading ? 'Running...' : 'Run Batch Simulation'}
                  <Activity className="ml-2 h-4 w-4" />
                </Button>
                <Button onClick={resetWorkflow} variant="outline">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Performance Metrics */}
          {performanceMetrics && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="mr-2 h-5 w-5" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Confusion Matrix</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getChartData()}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          >
                            {getChartData()?.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium mb-4">Model Metrics</h3>
                    <div className="space-y-4">
                      {getMetricsData().map((metric, index) => (
                        <div key={metric.name} className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm font-medium">{metric.name}</span>
                            <span className="text-sm font-bold">{metric.value}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${metric.value}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">Interpretation</h4>
                      <ul className="text-sm space-y-1">
                        <li><strong>Accuracy:</strong> Overall correctness of predictions</li>
                        <li><strong>Precision:</strong> Ability to avoid false positives</li>
                        <li><strong>Recall:</strong> Ability to detect all fraudulent transactions</li>
                        <li><strong>F1 Score:</strong> Balance between precision and recall</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Batch Results */}
          {simulationResults.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Simulation Results</CardTitle>
                <CardDescription>
                  {simulationResults.filter(r => r.prediction.fraudulent).length} transactions flagged as fraudulent out of {simulationResults.length}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Merchant</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actual</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Predicted</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Result</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {simulationResults.map((result, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap">${result.transaction.amount}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{result.transaction.merchant_category}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={result.transaction.actual_fraud ? 'destructive' : 'default'}>
                              {result.transaction.actual_fraud ? 'Fraudulent' : 'Genuine'}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={result.prediction.fraudulent ? 'destructive' : 'default'}>
                              {result.prediction.fraudulent ? 'Fraudulent' : 'Genuine'}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={
                              result.action.message.includes('blocked') ? 'destructive' : 'secondary'
                            }>
                              {result.action.message.includes('blocked') ? 'Blocked' : 'Flagged'}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={result.correct_prediction ? 'default' : 'destructive'}>
                              {result.correct_prediction ? 'Correct' : 'Incorrect'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Batch Data Preview */}
          {batchResults.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Generated Test Data</CardTitle>
                <CardDescription>
                  Preview of the transaction data used for testing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-96">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Merchant</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expected Fraud</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Features (V1-V5)</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {batchResults.slice(0, 10).map((result, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap">${result.amount}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{result.merchant_category}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant={result.expected_fraud ? 'destructive' : 'default'}>
                              {result.expected_fraud ? 'Yes' : 'No'}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {result.v1.toFixed(2)}, {result.v2.toFixed(2)}, {result.v3.toFixed(2)}, {result.v4.toFixed(2)}, {result.v5.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {batchResults.length > 10 && (
                  <p className="text-sm text-gray-500 mt-2">
                    Showing first 10 of {batchResults.length} records
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AIWorkflowTestPage;