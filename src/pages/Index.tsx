// src/pages/Index.tsx
import { useAuth } from '@/contexts/AuthContext';
import { LandingPage } from '@/components/LandingPage';
import { LoginPage } from '@/components/LoginPage';
import { AdminDashboard } from '@/components/AdminDashboard';
import { CustomerPortal } from '@/components/CustomerPortal';
import ApiTestPage from '@/pages/ApiTestPage';
import { useState } from 'react';

const Index = () => {
  const { user, isLoading } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [showApiTest, setShowApiTest] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-fade flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // If API test page is requested, show it
  if (showApiTest) {
    return <ApiTestPage onBack={() => setShowApiTest(false)} />;
  }

  // If user is logged in, show the appropriate dashboard
  if (user) {
    if (user.role === 'admin') {
      return <AdminDashboard onApiTest={() => setShowApiTest(true)} />;
    } else {
      return <CustomerPortal onApiTest={() => setShowApiTest(true)} />;
    }
  }

  // If login is requested, show login page
  if (showLogin) {
    return <LoginPage onBack={() => setShowLogin(false)} />;
  }

  // Otherwise show landing page
  return <LandingPage onGetStarted={() => setShowLogin(true)} onApiTest={() => setShowApiTest(true)} />;
};

export default Index;