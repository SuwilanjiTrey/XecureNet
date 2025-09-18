import { useState } from 'react';
import { Calendar, FileText, Download, Mail, Clock, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface GenerateReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const reportTypes = [
  { id: 'fraud-summary', name: 'Fraud Summary', description: 'Overview of fraud detection metrics' },
  { id: 'transaction-analysis', name: 'Transaction Analysis', description: 'Detailed transaction patterns and trends' },
  { id: 'user-activity', name: 'User Activity', description: 'User behavior and risk assessment' },
  { id: 'risk-assessment', name: 'Risk Assessment', description: 'Risk scoring and model performance' },
  { id: 'compliance', name: 'Compliance Report', description: 'Regulatory compliance and audit trail' }
];

const datePresets = [
  { id: 'last-7-days', name: 'Last 7 days' },
  { id: 'last-30-days', name: 'Last 30 days' },
  { id: 'last-3-months', name: 'Last 3 months' },
  { id: 'last-6-months', name: 'Last 6 months' },
  { id: 'last-year', name: 'Last year' },
  { id: 'custom', name: 'Custom range' }
];

const sampleData = {
  'fraud-summary': {
    totalTransactions: 24567,
    fraudDetected: 127,
    preventionRate: 98.7,
    falsePositives: 23,
    avgRiskScore: 34.2
  },
  'transaction-analysis': {
    highRiskTransactions: 89,
    averageAmount: 1250.50,
    peakHours: '2PM - 4PM',
    topMerchants: ['Electronics Store', 'Gas Station', 'Restaurant']
  }
};

export function GenerateReportModal({ open, onOpenChange }: GenerateReportModalProps) {
  const [reportType, setReportType] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [format, setFormat] = useState('pdf');
  const [riskLevels, setRiskLevels] = useState<string[]>([]);
  const [transactionTypes, setTransactionTypes] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [emailDelivery, setEmailDelivery] = useState(false);
  const [recipients, setRecipients] = useState('');
  const [scheduledReports, setScheduledReports] = useState(false);
  const [frequency, setFrequency] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  const handleRiskLevelChange = (level: string, checked: boolean) => {
    if (checked) {
      setRiskLevels([...riskLevels, level]);
    } else {
      setRiskLevels(riskLevels.filter(l => l !== level));
    }
  };

  const handleTransactionTypeChange = (type: string, checked: boolean) => {
    if (checked) {
      setTransactionTypes([...transactionTypes, type]);
    } else {
      setTransactionTypes(transactionTypes.filter(t => t !== type));
    }
  };

  const handleRegionChange = (region: string, checked: boolean) => {
    if (checked) {
      setRegions([...regions, region]);
    } else {
      setRegions(regions.filter(r => r !== region));
    }
  };

  const handlePreview = () => {
    if (!reportType || !dateRange) {
      toast({
        title: "Validation Error",
        description: "Please select report type and date range.",
        variant: "destructive"
      });
      return;
    }
    setShowPreview(true);
  };

  const handleGenerate = async () => {
    if (!reportType || !dateRange) {
      toast({
        title: "Validation Error",
        description: "Please select report type and date range.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast({
      title: "Report Generated",
      description: `${reportTypes.find(r => r.id === reportType)?.name} report has been generated successfully.`,
    });

    if (emailDelivery && recipients) {
      toast({
        title: "Report Sent",
        description: `Report has been emailed to ${recipients}`,
      });
    }

    setIsLoading(false);
    onOpenChange(false);
  };

  const selectedReportType = reportTypes.find(r => r.id === reportType);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Generate Report
          </DialogTitle>
          <DialogDescription>
            Create comprehensive reports for fraud analysis and compliance
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Report Type Selection */}
          <div className="space-y-4">
            <Label>Report Type *</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reportTypes.map((type) => (
                <Card 
                  key={type.id} 
                  className={`cursor-pointer transition-colors ${
                    reportType === type.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => setReportType(type.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className={`w-4 h-4 rounded-full border-2 ${
                          reportType === type.id ? 'border-primary bg-primary' : 'border-muted-foreground'
                        }`} />
                      </div>
                      <div>
                        <h4 className="font-medium">{type.name}</h4>
                        <p className="text-sm text-muted-foreground">{type.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="space-y-4">
            <Label>Date Range *</Label>
            <div className="grid grid-cols-3 gap-4">
              {datePresets.map((preset) => (
                <Button
                  key={preset.id}
                  variant={dateRange === preset.id ? "default" : "outline"}
                  onClick={() => setDateRange(preset.id)}
                  className="justify-start"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  {preset.name}
                </Button>
              ))}
            </div>
            {dateRange === 'custom' && (
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <Label>Start Date</Label>
                  <Input type="date" className="mt-1" />
                </div>
                <div>
                  <Label>End Date</Label>
                  <Input type="date" className="mt-1" />
                </div>
              </div>
            )}
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filter Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Risk Levels</Label>
                <div className="grid grid-cols-4 gap-4 mt-2">
                  {['Low', 'Medium', 'High', 'Critical'].map((level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <Checkbox
                        id={`risk-${level}`}
                        checked={riskLevels.includes(level)}
                        onCheckedChange={(checked) => 
                          handleRiskLevelChange(level, checked as boolean)
                        }
                      />
                      <Label htmlFor={`risk-${level}`} className="text-sm">{level}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Transaction Types</Label>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  {['Purchase', 'Refund', 'Transfer', 'Withdrawal', 'Deposit', 'Payment'].map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`type-${type}`}
                        checked={transactionTypes.includes(type)}
                        onCheckedChange={(checked) => 
                          handleTransactionTypeChange(type, checked as boolean)
                        }
                      />
                      <Label htmlFor={`type-${type}`} className="text-sm">{type}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Geographical Regions</Label>
                <div className="grid grid-cols-3 gap-4 mt-2">
                  {['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East', 'Africa'].map((region) => (
                    <div key={region} className="flex items-center space-x-2">
                      <Checkbox
                        id={`region-${region}`}
                        checked={regions.includes(region)}
                        onCheckedChange={(checked) => 
                          handleRegionChange(region, checked as boolean)
                        }
                      />
                      <Label htmlFor={`region-${region}`} className="text-sm">{region}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Format Selection */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="format">Export Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF Document</SelectItem>
                  <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                  <SelectItem value="csv">CSV File</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Email Delivery */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Email Delivery</Label>
                  <p className="text-sm text-muted-foreground">Send report directly to email recipients</p>
                </div>
                <Switch checked={emailDelivery} onCheckedChange={setEmailDelivery} />
              </div>
              {emailDelivery && (
                <div className="mt-4 space-y-3">
                  <div>
                    <Label htmlFor="recipients">Recipients</Label>
                    <Textarea
                      id="recipients"
                      placeholder="Enter email addresses separated by commas..."
                      value={recipients}
                      onChange={(e) => setRecipients(e.target.value)}
                      rows={2}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Scheduled Reports */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">Scheduled Reports</Label>
                  <p className="text-sm text-muted-foreground">Automatically generate this report on a schedule</p>
                </div>
                <Switch checked={scheduledReports} onCheckedChange={setScheduledReports} />
              </div>
              {scheduledReports && (
                <div className="mt-4">
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select value={frequency} onValueChange={setFrequency}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preview Section */}
          {showPreview && selectedReportType && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Report Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium">{selectedReportType.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {datePresets.find(p => p.id === dateRange)?.name}
                    </p>
                  </div>
                  
                  {sampleData[reportType as keyof typeof sampleData] && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                      {Object.entries(sampleData[reportType as keyof typeof sampleData]).map(([key, value]) => (
                        <div key={key} className="text-center">
                          <p className="text-sm text-muted-foreground">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </p>
                          <p className="font-medium">{value}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={handlePreview}>
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleGenerate} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}