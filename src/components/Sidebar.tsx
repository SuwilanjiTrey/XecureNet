import { 
  LayoutDashboard, 
  Activity, 
  AlertTriangle, 
  BarChart3, 
  Settings, 
  LogOut,
  Shield,
  Menu,
  X,
  CreditCard,
  Bell,
FlaskConical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useState } from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  role: 'admin' | 'customer';
}

export function Sidebar({ activeTab, onTabChange, role }: SidebarProps) {
  const { logout, user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const adminMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitor', label: 'Transaction Monitor', icon: Activity, badge: '12' },
    { id: 'alerts', label: 'Fraud Alerts', icon: AlertTriangle, badge: '3' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const customerMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'payment', label: 'Make Payment', icon: CreditCard },
    { id: 'alerts', label: 'Security Alerts', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const menuItems = role === 'admin' ? adminMenuItems : customerMenuItems;

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="sm"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
      </Button>

      <div className={`
        fixed md:static inset-y-0 left-0 z-40 
        ${isCollapsed ? '-translate-x-full md:translate-x-0 md:w-16' : 'translate-x-0 w-64'}
        transition-all duration-300 ease-in-out
        bg-card border-r border-border flex flex-col
      `}>
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            {!isCollapsed && (
              <div>
                <div className="font-semibold text-foreground">XecureNet</div>
                <div className="text-xs text-muted-foreground">AI Fraud Detection</div>
              </div>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-primary">
                {user?.username?.charAt(0).toUpperCase()}
              </span>
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-foreground truncate">
                  Welcome back, {user?.username}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {user?.email}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            {menuItems.map((item) => (
              <Button
                key={item.id}
                variant={activeTab === item.id ? 'default' : 'ghost'}
                className={`
                  w-full justify-start relative
                  ${isCollapsed ? 'px-2' : 'px-3'}
                  ${activeTab === item.id ? 'bg-primary text-primary-foreground' : ''}
                `}
                onClick={() => onTabChange(item.id)}
              >
                <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-3'}`} />
                {!isCollapsed && <span>{item.label}</span>}
                {!isCollapsed && 'badge' in item && item.badge && (
                  <span className="ml-auto bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded-full">
                    {String(item.badge)}
                  </span>
                )}
              </Button>
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between">
            <ThemeToggle />
            {!isCollapsed && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="md:flex hidden"
              >
                <Menu className="h-4 w-4" />
              </Button>
            )}
          </div>
          
	
          {/* Add API Test link */}
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => window.location.href = '/api-test'}
          >
            <FlaskConical className="mr-2 h-4 w-4" />
            API Test
          </Button>


          <Button
            variant="outline"
            className={`w-full justify-start ${isCollapsed ? 'px-2' : 'px-3'}`}
            onClick={logout}
          >
            <LogOut className={`h-4 w-4 ${isCollapsed ? '' : 'mr-3'}`} />
            {!isCollapsed && <span>Logout</span>}
          </Button>
        </div>

        {/* System Status */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full"></div>
            {!isCollapsed && (
              <span className="text-xs text-muted-foreground">System Status: Online</span>
            )}
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {!isCollapsed && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}
    </>
  );
}