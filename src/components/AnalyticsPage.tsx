// src/components/AnalyticsPage.tsx
import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown,
  Users,
  DollarSign,
  Activity,
  Shield,
  AlertTriangle,
  Calendar,
  MapPin,
  CreditCard,
  RefreshCw,
  Download,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { 
  AreaChart, Area, 
  BarChart, Bar, 
  LineChart, Line, 
  XAxis, YAxis, 
  CartesianGrid, 
  ResponsiveContainer,
  PieChart, Pie,
  Cell,
  ComposedChart,
  Scatter,
  ScatterChart,
  ZAxis
} from 'recharts';

interface Transaction {
  id: number;
  user_id: number;
  amount: string;
  currency: string;
  merchant_category?: string;
  timestamp: string;
  is_fraud: number;
  risk_score: number;
}

interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
  account_status: string;
}

interface Alert {
  id: number;
  transaction_id: number;
  alert_type: string;
  message: string;
  timestamp: string;
}

const API_BASE = 'http://localhost:5000';

export function AnalyticsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<string>('30d');

  // Fetch data from API
  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch transactions
      const transactionsResponse = await fetch(`${API_BASE}/transactions`);
      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json();
        setTransactions(transactionsData);
      }

      // Fetch users
      const usersResponse = await fetch(`${API_BASE}/users`);
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsers(usersData);
      }

      // Fetch alerts
      const alertsResponse = await fetch(`${API_BASE}/alerts`);
      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json();
        setAlerts(alertsData);
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchData();
  }, []);

  // Filter transactions based on time range
  const getFilteredTransactions = () => {
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }
    
    return transactions.filter(t => new Date(t.timestamp) >= startDate);
  };

  const filteredTransactions = getFilteredTransactions();

  // Generate monthly fraud trend data
  const generateFraudTrendData = () => {
    const monthlyData: Record<string, { transactions: number; fraud: number; amount: number }> = {};
    
    // Initialize last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      monthlyData[monthKey] = { transactions: 0, fraud: 0, amount: 0 };
    }
    
    // Aggregate data by month
    filteredTransactions.forEach(transaction => {
      const date = new Date(transaction.timestamp);
      const monthKey = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      
      if (monthlyData[monthKey]) {
        monthlyData[monthKey].transactions++;
        monthlyData[monthKey].amount += parseFloat(transaction.amount);
        if (transaction.is_fraud === 1) {
          monthlyData[monthKey].fraud++;
        }
      }
    });
    
    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      transactions: data.transactions,
      fraud: data.fraud,
      fraudRate: data.transactions > 0 ? (data.fraud / data.transactions * 100).toFixed(2) : 0,
      amount: data.amount
    }));
  };

  // Generate risk distribution data
  const generateRiskDistributionData = () => {
    const riskLevels = { 
      'Low (0-250)': 0, 
      'Medium (250-500)': 0, 
      'High (500-750)': 0, 
      'Critical (750+)': 0 
    };
    
    filteredTransactions.forEach(transaction => {
      if (transaction.risk_score < 250) riskLevels['Low (0-250)']++;
      else if (transaction.risk_score < 500) riskLevels['Medium (250-500)']++;
      else if (transaction.risk_score < 750) riskLevels['High (500-750)']++;
      else riskLevels['Critical (750+)']++;
    });
    
    return Object.entries(riskLevels).map(([risk, count]) => ({
      risk,
      count,
      percentage: filteredTransactions.length > 0 ? (count / filteredTransactions.length * 100).toFixed(1) : 0
    }));
  };

  // Generate merchant category data
  const generateMerchantCategoryData = () => {
    const categoryCount: Record<string, { transactions: number; fraud: number }> = {};
    
    filteredTransactions.forEach(transaction => {
      const category = transaction.merchant_category || 'Unknown';
      
      if (!categoryCount[category]) {
        categoryCount[category] = { transactions: 0, fraud: 0 };
      }
      
      categoryCount[category].transactions++;
      if (transaction.is_fraud === 1) {
        categoryCount[category].fraud++;
      }
    });
    
    // Sort by transaction count and take top 10
    return Object.entries(categoryCount)
      .sort((a, b) => b[1].transactions - a[1].transactions)
      .slice(0, 10)
      .map(([category, data]) => ({
        category,
        transactions: data.transactions,
        fraud: data.fraud,
        fraudRate: data.transactions > 0 ? (data.fraud / data.transactions * 100).toFixed(1) : 0
      }));
  };

  // Generate hourly transaction pattern data
  const generateHourlyPatternData = () => {
    const hourlyData: Record<number, { transactions: number; fraud: number }> = {};
    
    // Initialize all hours
    for (let i = 0; i < 24; i++) {
      hourlyData[i] = { transactions: 0, fraud: 0 };
    }
    
    // Count transactions by hour
    filteredTransactions.forEach(transaction => {
      const hour = new Date(transaction.timestamp).getHours();
      hourlyData[hour].transactions++;
      if (transaction.is_fraud === 1) {
        hourlyData[hour].fraud++;
      }
    });
    
    return Object.entries(hourlyData).map(([hour, data]) => ({
      hour: `${hour}:00`,
      transactions: data.transactions,
      fraud: data.fraud,
      fraudRate: data.transactions > 0 ? (data.fraud / data.transactions * 100).toFixed(1) : 0
    }));
  };

  // Generate scatter plot data for amount vs risk score
  const generateScatterData = () => {
    return filteredTransactions.map(transaction => ({
      amount: parseFloat(transaction.amount),
      riskScore: transaction.risk_score,
      isFraud: transaction.is_fraud === 1
    }));
  };

  // Calculate metrics
  const calculateMetrics = () => {
    const totalTransactions = filteredTransactions.length;
    const totalFraud = filteredTransactions.filter(t => t.is_fraud === 1).length;
    const fraudRate = totalTransactions > 0 ? (totalFraud / totalTransactions * 100).toFixed(2) : 0;
    const totalAmount = filteredTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const avgRiskScore = filteredTransactions.reduce((sum, t) => sum + t.risk_score, 0) / totalTransactions;
    
    return {
      totalTransactions,
      totalFraud,
      fraudRate,
      totalAmount,
      avgRiskScore: avgRiskScore.toFixed(1)
    };
  };

  const fraudTrendData = generateFraudTrendData();
  const riskDistributionData = generateRiskDistributionData();
  const merchantCategoryData = generateMerchantCategoryData();
  const hourlyPatternData = generateHourlyPatternData();
  const scatterData = generateScatterData();
  const metrics = calculateMetrics();

  // Export data as CSV
  const exportData = () => {
    const headers = ['Date', 'Amount', 'Merchant Category', 'Risk Score', 'Is Fraud'];
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map(t => [
        new Date(t.timestamp).toLocaleDateString(),
        t.amount,
        t.merchant_category || 'Unknown',
        t.risk_score,
        t.is_fraud
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transaction_analytics_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Comprehensive fraud detection analytics and insights</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={fetchData} disabled={loading} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={exportData} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalTransactions.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              In selected time period
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraudulent Transactions</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.totalFraud}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.fraudRate}% of total transactions
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">
              Total transaction value
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Risk Score</CardTitle>
            <Shield className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{metrics.avgRiskScore}</div>
            <p className="text-xs text-muted-foreground">
              Average risk score
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraud Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.fraudRate}%</div>
            <p className="text-xs text-muted-foreground">
              Percentage of fraudulent transactions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span>Monthly Fraud Trend</span>
            </CardTitle>
            <CardDescription>Fraud detection trends over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ChartContainer config={{
                transactions: {
                  label: "Transactions",
                  color: "hsl(var(--primary))",
                },
                fraud: {
                  label: "Fraud Rate %",
                  color: "hsl(var(--destructive))",
                },
              }}>
                <ComposedChart data={fraudTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="transactions" 
                    fill="hsl(var(--primary))" 
                    fillOpacity={0.3}
                    stroke="hsl(var(--primary))"
                    name="Transactions"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="fraudRate" 
                    stroke="hsl(var(--destructive))"
                    strokeWidth={2}
                    name="Fraud Rate %"
                  />
                </ComposedChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-primary" />
              <span>Risk Distribution</span>
            </CardTitle>
            <CardDescription>Distribution of transaction risk scores</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ChartContainer config={{
                count: {
                  label: "Transactions",
                  color: "hsl(var(--primary))",
                },
              }}>
                <BarChart data={riskDistributionData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="risk" type="category" width={80} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="count" 
                    fill="hsl(var(--primary))"
                    name="Transactions"
                  />
                </BarChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-primary" />
              <span>Top Merchant Categories</span>
            </CardTitle>
            <CardDescription>Transaction volume by merchant category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ChartContainer config={{
                transactions: {
                  label: "Transactions",
                  color: "hsl(var(--primary))",
                },
                fraudRate: {
                  label: "Fraud Rate %",
                  color: "hsl(var(--destructive))",
                },
              }}>
                <BarChart data={merchantCategoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" angle={-45} textAnchor="end" height={60} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="transactions" 
                    fill="hsl(var(--primary))"
                    name="Transactions"
                  />
                </BarChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-primary" />
              <span>Hourly Transaction Pattern</span>
            </CardTitle>
            <CardDescription>Transaction volume by hour of day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ChartContainer config={{
                transactions: {
                  label: "Transactions",
                  color: "hsl(var(--primary))",
                },
              }}>
                <AreaChart data={hourlyPatternData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area 
                    type="monotone" 
                    dataKey="transactions" 
                    stroke="hsl(var(--primary))" 
                    fill="hsl(var(--primary))" 
                    fillOpacity={0.3}
                    name="Transactions"
                  />
                </AreaChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>
      </div>


<Card className="shadow-card">
  <CardHeader>
    <CardTitle className="flex items-center space-x-2">
      <Scatter className="w-5 h-5 text-primary" />
      <span>Amount vs. Risk Score</span>
    </CardTitle>
    <CardDescription>Relationship between transaction amount and risk score</CardDescription>
  </CardHeader>
  <CardContent>
    <div className="h-[400px]">
      <ChartContainer config={{
        amount: {
          label: "Amount",
          color: "hsl(var(--primary))",
        },
      }}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="amount" name="Amount ($)" type="number" />
          <YAxis dataKey="riskScore" name="Risk Score" />
          <ZAxis range={[0, 1000]} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Scatter 
            name="Transactions" 
            data={scatterData} 
            fill="#8884d8"
          >
            {scatterData.map((entry, index) => (
              <Scatter 
                key={`point-${index}`} 
                cx={entry.amount} 
                cy={entry.riskScore} 
                r={entry.isFraud ? 8 : 4}
                fill={entry.isFraud ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ChartContainer>
    </div>
  </CardContent>
</Card>
    </div>
  );
}