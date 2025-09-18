import { useState, useEffect } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Activity,
  Eye,
  FileText,
  BarChart3,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Transaction {
  id: number;
  user_id: number;
  amount: string;
  created_at: string;
  merchant_category?: string;
  status: 'completed' | 'pending' | 'blocked';
  riskLevel: 'low' | 'medium' | 'high';
  is_fraud?: number;
}

interface Alert {
  id: number;
  transaction_id: number;
  alert_type: string;
  message: string;
  timestamp: string;
}

interface RiskAssessment {
  score: number;
  category: string;
  factors: string[];
}

interface SecurityAlertsPageProps {
  userId?: number;
  transactions: Transaction[];
  alerts: Alert[];
  onRefresh: () => void;
}

const API_BASE = 'http://localhost:5000';

export function SecurityAlertsPage({ userId, transactions, alerts, onRefresh }: SecurityAlertsPageProps) {
  const [loading, setLoading] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [transactionReport, setTransactionReport] = useState<any>(null);
  const [riskHistory, setRiskHistory] = useState<any[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);

  useEffect(() => {
    if (transactions.length > 0) {
      calculateRiskAssessment();
      fetchRiskHistory();
    }
  }, [transactions]);

  const calculateRiskAssessment = () => {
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
    const riskScore = Math.min(avgTransactionRisk + alertImpact, 100);
    
    // Determine risk category
    let category = 'Low';
    if (riskScore >= 70) category = 'High';
    else if (riskScore >= 40) category = 'Medium';
    
    // Determine risk factors
    const factors: string[] = [];
    
    if (transactions.some(t => t.riskLevel === 'high')) {
      factors.push('High-risk transactions detected');
    }
    
    if (alerts.some(a => a.alert_type === 'blocked')) {
      factors.push('Blocked transactions in history');
    }
    
    if (alerts.length > 3) {
      factors.push('Multiple security alerts');
    }
    
    if (transactions.some(t => parseFloat(t.amount) > 1000)) {
      factors.push('Large transaction amounts');
    }
    
    setRiskAssessment({
      score: riskScore,
      category,
      factors
    });
  };

  const fetchRiskHistory = async () => {
    try {
      // In a real app, this would fetch historical risk data from the API
      // For now, we'll generate mock data based on transactions
      const history = [];
      const today = new Date();
      
      for (let i = 30; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        // Generate a somewhat realistic risk score that fluctuates
        const baseScore = 30 + Math.sin(i / 5) * 20;
        const randomVariation = Math.random() * 20 - 10;
        const score = Math.max(0, Math.min(100, baseScore + randomVariation));
        
        history.push({
          date: date.toISOString().split('T')[0],
          score: Math.round(score)
        });
      }
      
      setRiskHistory(history);
    } catch (error) {
      console.error('Error fetching risk history:', error);
    }
  };

  const handleAlertClick = async (alert: Alert) => {
    setSelectedAlert(alert);
    
    // Find the related transaction
    const transaction = transactions.find(t => t.id === alert.transaction_id);
    if (transaction) {
      setSelectedTransaction(transaction);
      
      // Fetch transaction report
      try {
        const response = await fetch(`${API_BASE}/ai/report/transaction/${alert.transaction_id}`);
        if (response.ok) {
          const report = await response.json();
          setTransactionReport(report);
        }
      } catch (error) {
        console.error('Error fetching transaction report:', error);
      }
      
      // Get AI analysis
      try {
        const response = await fetch(`${API_BASE}/ai/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            // In a real app, we would pass the actual transaction features
            V1: Math.random() - 0.5,
            V2: Math.random() - 0.5,
            V3: Math.random() - 0.5,
            V4: Math.random() - 0.5,
            V5: Math.random() - 0.5,
            Amount: parseFloat(transaction.amount)
          })
        });
        
        if (response.ok) {
          const analysis = await response.json();
          setAiAnalysis(analysis);
        }
      } catch (error) {
        console.error('Error fetching AI analysis:', error);
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAlertIcon = (alertType: string) => {
    switch (alertType) {
      case 'blocked':
        return <XCircle className="h-5 w-5 text-destructive" />;
      case 'flagged':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Shield className="h-5 w-5 text-blue-500" />;
    }
  };

  const getRiskColor = (score: number) => {
    if (score < 30) return 'text-green-500';
    if (score < 70) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getRiskBadgeVariant = (score: number) => {
    if (score < 30) return 'default';
    if (score < 70) return 'secondary';
    return 'destructive';
  };

  // Prepare data for charts
  const getAlertTypeData = () => {
    const alertTypes: Record<string, number> = {};
    
    alerts.forEach(alert => {
      alertTypes[alert.alert_type] = (alertTypes[alert.alert_type] || 0) + 1;
    });
    
    return Object.entries(alertTypes).map(([type, count]) => ({
      name: type,
      value: count
    }));
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Security Alerts</h1>
          <p className="text-muted-foreground">Monitor and manage security alerts for your account</p>
        </div>
        <Button onClick={onRefresh} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Risk Overview */}
      {riskAssessment && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Risk Score</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getRiskColor(riskAssessment.score)}`}>
                {riskAssessment.score}
              </div>
              <p className="text-xs text-muted-foreground">Current risk level</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Risk Category</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <Badge variant={getRiskBadgeVariant(riskAssessment.score)}>
                  {riskAssessment.category}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Assessment category</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{alerts.length}</div>
              <p className="text-xs text-muted-foreground">Security alerts</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="alerts" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="alerts">Security Alerts</TabsTrigger>
          <TabsTrigger value="analytics">Risk Analytics</TabsTrigger>
          <TabsTrigger value="details">Alert Details</TabsTrigger>
        </TabsList>
        
        <TabsContent value="alerts" className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
                <span>Recent Security Alerts</span>
              </CardTitle>
              <CardDescription>
                Review and take action on security alerts for your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alerts.length > 0 ? (
                <div className="space-y-4">
                  {alerts.map(alert => (
                    <div 
                      key={alert.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => handleAlertClick(alert)}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-muted">
                          {getAlertIcon(alert.alert_type)}
                        </div>
                        <div>
                          <div className="font-medium">{alert.alert_type}</div>
                          <div className="text-sm text-muted-foreground">{alert.message}</div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {formatDate(alert.timestamp)}
                        </div>
                        <Badge variant={
                          alert.alert_type === 'blocked' ? 'destructive' :
                          alert.alert_type === 'flagged' ? 'secondary' : 'default'
                        }>
                          {alert.alert_type}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium">No Security Alerts</h3>
                  <p className="text-muted-foreground">Your account is secure with no active alerts</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk History Chart */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <span>Risk Score History</span>
                </CardTitle>
                <CardDescription>
                  Your account risk score over the last 30 days
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={riskHistory}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#8884d8" 
                        activeDot={{ r: 8 }} 
                        name="Risk Score"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Alert Types Chart */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <span>Alert Types Distribution</span>
                </CardTitle>
                <CardDescription>
                  Breakdown of security alert types
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getAlertTypeData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {getAlertTypeData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Risk Factors */}
          {riskAssessment && riskAssessment.factors.length > 0 && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Risk Factors</CardTitle>
                <CardDescription>
                  Factors contributing to your current risk score
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {riskAssessment.factors.map((factor, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 border border-border rounded-lg">
                      <AlertTriangle className="h-5 w-5 text-yellow-500" />
                      <span>{factor}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="details" className="space-y-6">
          {selectedAlert && selectedTransaction ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Alert Details */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    {getAlertIcon(selectedAlert.alert_type)}
                    <span>Alert Details</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Alert Type</h3>
                    <p className="font-medium">
                      <Badge variant={
                        selectedAlert.alert_type === 'blocked' ? 'destructive' :
                        selectedAlert.alert_type === 'flagged' ? 'secondary' : 'default'
                      }>
                        {selectedAlert.alert_type}
                      </Badge>
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Message</h3>
                    <p className="font-medium">{selectedAlert.message}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Timestamp</h3>
                    <p className="font-medium">{formatDate(selectedAlert.timestamp)}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Transaction ID</h3>
                    <p className="font-medium">#{selectedAlert.transaction_id}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Transaction Details */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <span>Transaction Details</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Amount</h3>
                    <p className="font-medium">${Math.abs(parseFloat(selectedTransaction.amount)).toFixed(2)}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Merchant</h3>
                    <p className="font-medium">{selectedTransaction.merchant_category || 'Unknown'}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Date</h3>
                    <p className="font-medium">{formatDate(selectedTransaction.created_at)}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
                    <p className="font-medium">
                      <Badge variant={
                        selectedTransaction.status === 'completed' ? 'default' :
                        selectedTransaction.status === 'pending' ? 'secondary' : 'destructive'
                      }>
                        {selectedTransaction.status}
                      </Badge>
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Risk Level</h3>
                    <p className="font-medium">
                      <Badge variant={
                        selectedTransaction.riskLevel === 'low' ? 'default' :
                        selectedTransaction.riskLevel === 'medium' ? 'secondary' : 'destructive'
                      }>
                        {selectedTransaction.riskLevel}
                      </Badge>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="shadow-card">
              <CardContent className="p-12 text-center">
                <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Alert Selected</h3>
                <p className="text-muted-foreground">
                  Select an alert from the Security Alerts tab to view details
                </p>
              </CardContent>
            </Card>
          )}

          {/* AI Analysis */}
          {aiAnalysis && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <span>AI Fraud Analysis</span>
                </CardTitle>
                <CardDescription>
                  AI-powered analysis of the transaction
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    aiAnalysis.fraudulent ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                  }`}>
                    {aiAnalysis.fraudulent ? <XCircle className="h-6 w-6" /> : <CheckCircle className="h-6 w-6" />}
                  </div>
                  <div>
                    <p className="font-medium">
                      {aiAnalysis.fraudulent ? 'Fraudulent Transaction Detected' : 'Genuine Transaction'}
                    </p>
                    <p className="text-sm text-muted-foreground">{aiAnalysis.message}</p>
                  </div>
                  <Badge variant={aiAnalysis.fraudulent ? 'destructive' : 'default'}>
                    {aiAnalysis.fraudulent ? 'High Risk' : 'Low Risk'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Transaction Report */}
          {transactionReport && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <span>Transaction Report</span>
                </CardTitle>
                <CardDescription>
                  Detailed report for transaction #{selectedTransaction?.id}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Risk Assessment</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Risk Score:</span>
                        <span className="font-medium">{transactionReport.risk_assessment.score}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Category:</span>
                        <span className="font-medium">{transactionReport.risk_assessment.category}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Risk Factors</h3>
                    <ul className="list-disc pl-5 text-sm">
                      {transactionReport.risk_assessment.factors.map((factor: string, index: number) => (
                        <li key={index}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Report Generated:</span>
                    <span className="font-medium">{formatDate(transactionReport.generated_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}