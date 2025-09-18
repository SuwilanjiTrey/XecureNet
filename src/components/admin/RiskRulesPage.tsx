import { useState } from 'react';
import { Plus, Play, Pause, Edit, Trash2, Copy, Settings, BarChart3, TestTube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface RiskRule {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'testing';
  priority: number;
  conditions: string[];
  actions: string[];
  triggerCount: number;
  accuracy: number;
  falsePositives: number;
  createdDate: string;
  lastModified: string;
  version: string;
}

const mockRules: RiskRule[] = [
  {
    id: 'RULE-001',
    name: 'High Value Transaction Alert',
    description: 'Flags transactions over $5,000 from new or unverified merchants',
    status: 'active',
    priority: 1,
    conditions: ['Amount > $5,000', 'New merchant', 'First transaction'],
    actions: ['Flag for review', 'Require additional verification'],
    triggerCount: 45,
    accuracy: 92.5,
    falsePositives: 3,
    createdDate: '2023-08-15',
    lastModified: '2024-01-10',
    version: '1.2'
  },
  {
    id: 'RULE-002',
    name: 'Velocity Check',
    description: 'Detects multiple transactions within short time periods',
    status: 'active',
    priority: 2,
    conditions: ['5+ transactions in 10 minutes', 'Same card'],
    actions: ['Temporary block', 'Send alert'],
    triggerCount: 23,
    accuracy: 88.2,
    falsePositives: 5,
    createdDate: '2023-09-20',
    lastModified: '2024-01-05',
    version: '1.0'
  },
  {
    id: 'RULE-003',
    name: 'Geographic Anomaly',
    description: 'Flags transactions in unusual locations for the user',
    status: 'testing',
    priority: 3,
    conditions: ['Location != usual pattern', 'Distance > 500 miles'],
    actions: ['Flag for review', 'Send SMS verification'],
    triggerCount: 67,
    accuracy: 78.5,
    falsePositives: 12,
    createdDate: '2023-11-10',
    lastModified: '2024-01-12',
    version: '2.1'
  }
];

const ruleTemplates = [
  { id: 'template-1', name: 'Amount Threshold', description: 'Flag transactions above specified amount' },
  { id: 'template-2', name: 'Merchant Category', description: 'Monitor specific merchant categories' },
  { id: 'template-3', name: 'Time-based Pattern', description: 'Detect unusual timing patterns' },
  { id: 'template-4', name: 'Location-based', description: 'Geographic fraud detection' },
  { id: 'template-5', name: 'Velocity Check', description: 'Multiple transactions detection' }
];

export function RiskRulesPage() {
  const [selectedRule, setSelectedRule] = useState<RiskRule | null>(null);
  const [showRuleBuilder, setShowRuleBuilder] = useState(false);
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleDescription, setNewRuleDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [testResults, setTestResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleToggleRule = async (ruleId: string, currentStatus: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    toast({
      title: "Rule Updated",
      description: `Rule ${ruleId} is now ${newStatus}.`,
    });
    
    setIsLoading(false);
  };

  const handleTestRule = async (ruleId: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock test results
    const mockResults = {
      transactionsTested: 1000,
      flagged: 45,
      accuracy: 89.2,
      falsePositives: 5,
      falseNegatives: 3,
      processingTime: '245ms'
    };
    
    setTestResults(mockResults);
    toast({
      title: "Test Completed",
      description: `Rule tested against 1000 sample transactions.`,
    });
    
    setIsLoading(false);
  };

  const handleCreateRule = async () => {
    if (!newRuleName || !selectedTemplate) {
      toast({
        title: "Validation Error",
        description: "Please fill in rule name and select a template.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Rule Created",
      description: `New rule "${newRuleName}" has been created successfully.`,
    });

    setNewRuleName('');
    setNewRuleDescription('');
    setSelectedTemplate('');
    setShowRuleBuilder(false);
    setIsLoading(false);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'inactive': return 'secondary';
      case 'testing': return 'outline';
      default: return 'default';
    }
  };

  const getPriorityBadgeColor = (priority: number) => {
    if (priority <= 2) return 'destructive';
    if (priority <= 4) return 'secondary';
    return 'default';
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Settings className="w-8 h-8 text-primary" />
            Risk Rules Management
          </h1>
          <p className="text-muted-foreground">Create, test, and manage fraud detection rules</p>
        </div>
        <Button onClick={() => setShowRuleBuilder(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Rule
        </Button>
      </div>

      <Tabs defaultValue="active-rules" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active-rules">Active Rules</TabsTrigger>
          <TabsTrigger value="rule-builder">Rule Builder</TabsTrigger>
          <TabsTrigger value="testing">Testing Environment</TabsTrigger>
          <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active-rules" className="space-y-4">
          {/* Rules Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Triggers</TableHead>
                    <TableHead>Accuracy</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">{rule.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeColor(rule.status)}>
                          {rule.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getPriorityBadgeColor(rule.priority)}>
                          P{rule.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>{rule.triggerCount}</TableCell>
                      <TableCell>{rule.accuracy}%</TableCell>
                      <TableCell>v{rule.version}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedRule(rule)}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleRule(rule.id, rule.status)}
                          >
                            {rule.status === 'active' ? 
                              <Pause className="w-3 h-3" /> : 
                              <Play className="w-3 h-3" />
                            }
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTestRule(rule.id)}
                          >
                            <TestTube className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rule-builder" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rule Builder</CardTitle>
              <p className="text-sm text-muted-foreground">Create new fraud detection rules using templates or custom conditions</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="rule-name">Rule Name</Label>
                  <Input
                    id="rule-name"
                    placeholder="Enter rule name"
                    value={newRuleName}
                    onChange={(e) => setNewRuleName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="rule-priority">Priority Level</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">High (P1)</SelectItem>
                      <SelectItem value="2">Medium (P2)</SelectItem>
                      <SelectItem value="3">Low (P3)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="rule-description">Description</Label>
                <Textarea
                  id="rule-description"
                  placeholder="Describe what this rule detects and why it's important"
                  value={newRuleDescription}
                  onChange={(e) => setNewRuleDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div>
                <Label>Rule Template</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  {ruleTemplates.map((template) => (
                    <Card 
                      key={template.id} 
                      className={`cursor-pointer transition-colors ${
                        selectedTemplate === template.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0">
                            <div className={`w-4 h-4 rounded-full border-2 ${
                              selectedTemplate === template.id ? 'border-primary bg-primary' : 'border-muted-foreground'
                            }`} />
                          </div>
                          <div>
                            <h4 className="font-medium">{template.name}</h4>
                            <p className="text-sm text-muted-foreground">{template.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {selectedTemplate && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Rule Conditions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Condition Type</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select condition" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="amount">Transaction Amount</SelectItem>
                            <SelectItem value="merchant">Merchant Category</SelectItem>
                            <SelectItem value="location">Geographic Location</SelectItem>
                            <SelectItem value="time">Time Pattern</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Operator</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select operator" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="greater">Greater than</SelectItem>
                            <SelectItem value="less">Less than</SelectItem>
                            <SelectItem value="equals">Equals</SelectItem>
                            <SelectItem value="contains">Contains</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>Value</Label>
                      <Input placeholder="Enter condition value" />
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex justify-end gap-3">
                <Button variant="outline">Save as Draft</Button>
                <Button onClick={handleCreateRule} disabled={isLoading}>
                  {isLoading ? 'Creating...' : 'Create Rule'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rule Testing Environment</CardTitle>
              <p className="text-sm text-muted-foreground">Test rules against historical data before deployment</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Select Rule to Test</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a rule" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockRules.map((rule) => (
                        <SelectItem key={rule.id} value={rule.id}>
                          {rule.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Test Dataset</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select dataset" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                      <SelectItem value="sample-1000">Sample 1000 Transactions</SelectItem>
                      <SelectItem value="high-risk">High Risk Transactions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={() => handleTestRule('test')} disabled={isLoading}>
                {isLoading ? 'Running Test...' : 'Run Test'}
              </Button>

              {testResults && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Test Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{testResults.flagged}</div>
                        <div className="text-sm text-muted-foreground">Transactions Flagged</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{testResults.accuracy}%</div>
                        <div className="text-sm text-muted-foreground">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{testResults.falsePositives}</div>
                        <div className="text-sm text-muted-foreground">False Positives</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rule Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockRules.map((rule) => (
                    <div key={rule.id} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{rule.name}</span>
                      <Badge variant={rule.accuracy >= 90 ? 'default' : rule.accuracy >= 80 ? 'secondary' : 'destructive'}>
                        {rule.accuracy}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">False Positive Rates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockRules.map((rule) => (
                    <div key={rule.id} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{rule.name}</span>
                      <span className="text-sm text-muted-foreground">{rule.falsePositives}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Trigger Frequency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockRules.map((rule) => (
                    <div key={rule.id} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{rule.name}</span>
                      <span className="text-sm text-muted-foreground">{rule.triggerCount} times</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Rule Detail Dialog */}
      {selectedRule && (
        <Dialog open={!!selectedRule} onOpenChange={() => setSelectedRule(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Rule - {selectedRule.name}</DialogTitle>
              <DialogDescription>
                Modify rule conditions, actions, and settings
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Rule Status</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Switch checked={selectedRule.status === 'active'} />
                  <span className="text-sm">{selectedRule.status === 'active' ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
              <div>
                <Label>Conditions</Label>
                <div className="space-y-2 mt-1">
                  {selectedRule.conditions.map((condition, index) => (
                    <div key={index} className="text-sm p-2 bg-muted rounded">
                      {condition}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label>Actions</Label>
                <div className="space-y-2 mt-1">
                  {selectedRule.actions.map((action, index) => (
                    <div key={index} className="text-sm p-2 bg-muted rounded">
                      {action}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedRule(null)}>
                  Cancel
                </Button>
                <Button>Save Changes</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}