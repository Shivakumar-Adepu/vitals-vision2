import { Activity, Shield, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';

export function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <Activity className="h-6 w-6 text-primary-foreground" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full border-2 border-card animate-status-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-bold font-formal text-primary">
                  Vitals-Vision AI
                </h1>
                <p className="text-xs text-muted-foreground">
                  Healthcare Monitoring Dashboard
                </p>
              </div>
            </div>
          </div>

          {/* Center - Institution */}
          <div className="hidden md:flex flex-col items-center">
            <p className="text-sm font-formal font-semibold text-foreground">
              DRK College of Engineering
            </p>
            <p className="text-xs text-muted-foreground">
              AI-Powered Non-Invasive Patient Monitoring
            </p>
          </div>

          {/* Right side - Status and Time */}
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5">
              <Shield className="h-3.5 w-3.5 text-success" />
              <span className="text-xs">Privacy-First Design</span>
            </Badge>
            
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div className="text-right">
                <p className="font-medium font-formal">
                  {currentTime.toLocaleTimeString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {currentTime.toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
