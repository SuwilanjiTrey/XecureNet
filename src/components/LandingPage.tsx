import { Shield, TrendingUp, Globe, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ThemeToggle';

interface LandingPageProps {
  onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const features = [
    {
      icon: Shield,
      title: 'AI-Powered Detection',
      description: 'Advanced machine learning algorithms analyze transaction patterns in real-time, achieving 99.7% accuracy in fraud detection.',
    },
    {
      icon: TrendingUp,
      title: 'Real-Time Analytics',
      description: 'Get instant insights with comprehensive dashboards, trend analysis, and customizable reporting for informed decision-making.',
    },
    {
      icon: Globe,
      title: 'Global Coverage',
      description: 'Monitor transactions worldwide with geographic analysis and location-based risk assessment for comprehensive protection.',
    },
  ];

  const stats = [
    { value: '99.7%', label: 'Detection Accuracy' },
    { value: '$2.4B', label: 'Fraud Prevented' },
    { value: '50M+', label: 'Transactions Analyzed' },
    { value: '<200ms', label: 'Response Time' },
  ];

  const securityFeatures = [
    'Advanced risk scoring algorithms',
    'Real-time transaction monitoring',
    'Comprehensive case management',
    'PCI DSS compliant infrastructure',
    '24/7 automated monitoring',
  ];

  return (
    <div className="min-h-screen bg-gradient-fade">
      {/* Header */}
      <header className="flex items-center justify-between p-6 max-w-7xl mx-auto">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">XecureNet</span>
          <span className="text-sm text-muted-foreground">AI-Powered Fraud Protection</span>
        </div>
        <nav className="hidden md:flex items-center space-x-8">
          <a href="#about" className="text-foreground hover:text-primary transition-colors">About</a>
          <a href="#contact" className="text-foreground hover:text-primary transition-colors">Contact</a>
          <ThemeToggle />
        </nav>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium mb-8">
          <CheckCircle className="w-4 h-4 mr-2" />
          Next-Generation Fraud Detection
        </div>
        
        <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
          Protect Your Business with
          <br />
          <span className="bg-gradient-primary bg-clip-text text-transparent">
            AI-Powered Security
          </span>
        </h1>
        
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-12">
          XecureNet combines advanced machine learning algorithms with real-time transaction
          analysis to provide unparalleled fraud detection and prevention for financial
          institutions and merchants.
        </p>

        <Button 
          onClick={onGetStarted}
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 text-lg font-semibold shadow-primary"
        >
          Get Started Today With Our Demo
        </Button>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-foreground mb-4">Why Choose XecureNet?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our comprehensive fraud detection system offers enterprise-grade security with
            cutting-edge AI technology.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {features.map((feature, index) => (
            <Card key={index} className="shadow-card hover:shadow-primary transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Security Features */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="text-2xl font-bold text-foreground mb-6">Enterprise-Grade Security</h3>
            <ul className="space-y-4">
              {securityFeatures.map((feature, index) => (
                <li key={index} className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-success" />
                  <span className="text-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <Card className="p-6 bg-gradient-secondary shadow-card">
            <h4 className="text-lg font-semibold text-foreground mb-4">Live Demo</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Transaction Analysis</span>
                <span className="text-sm text-success font-medium">Low Risk</span>
              </div>
              <div className="text-lg font-bold text-foreground">$89.99 - Amazon Store</div>
              <div className="text-sm text-muted-foreground">Risk Score: 15/100</div>
              
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Transaction Analysis</span>
                  <span className="text-sm text-destructive font-medium">High Risk</span>
                </div>
                <div className="text-lg font-bold text-foreground">$2,500.00 - Electronics Pro</div>
                <div className="text-sm text-muted-foreground">Risk Score: 89/100</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">Ready to Secure Your Business?</h2>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
          Join thousands of businesses already protected by XecureNet's advanced fraud
          detection technology.
        </p>
        <Button 
          onClick={onGetStarted}
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 text-lg font-semibold shadow-primary"
        >
          Get Started Today
        </Button>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">XecureNet</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 XecureNet. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
