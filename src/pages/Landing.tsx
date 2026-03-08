import { Link } from 'react-router-dom';
import { Activity, Shield, Zap, BarChart3, Eye, AlertTriangle, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';

const features = [
  {
    icon: Eye,
    title: 'AI Fall Detection',
    description: 'CNN-LSTM powered pose estimation detects falls in real-time using MediaPipe skeleton mapping.',
  },
  {
    icon: Shield,
    title: 'Privacy-Preserving',
    description: 'Only skeleton data is processed — raw video never leaves the device. Zero patient exposure.',
  },
  {
    icon: Zap,
    title: 'Real-Time Alerts',
    description: 'WebSocket-powered emergency alerts reach your dashboard within milliseconds of detection.',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Vitals',
    description: 'Track respiratory rates, movement patterns, and emergency history with interactive charts.',
  },
  {
    icon: AlertTriangle,
    title: 'Seizure & Emergency Detection',
    description: 'Advanced posture analysis for seizure events and respiratory distress beyond fall detection.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Camera Pairing',
    description: 'Scan a QR code to instantly stream your mobile camera via WebRTC for bedside monitoring.',
  },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Activity className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold font-formal text-primary">Vitals-Vision AI</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link to="/auth">
                  <Button>Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Activity className="h-4 w-4" />
            AI-Powered Healthcare Monitoring
          </div>
          <h1 className="text-4xl md:text-6xl font-bold font-formal text-foreground mb-6 leading-tight">
            Non-Invasive Patient{' '}
            <span className="text-primary">Monitoring</span> for the Golden Hour
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Vitals-Vision AI uses MediaPipe pose estimation and deep learning to detect falls, seizures, and respiratory distress — preserving patient privacy with skeleton-only processing.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to={user ? '/' : '/auth'}>
              <Button size="lg" className="text-base px-8">
                {user ? 'Open Dashboard' : 'Get Started Free'}
              </Button>
            </Link>
            <a href="#features">
              <Button size="lg" variant="outline" className="text-base px-8">
                Learn More
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold font-formal text-center mb-12">
          Everything You Need for <span className="text-primary">Smart Monitoring</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <Card key={f.title} className="bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold font-formal mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16">
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold font-formal mb-4">
            Ready to Transform Patient Safety?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Deploy Vitals-Vision AI in your ward today. No wearables, no cameras storing footage — just intelligent, privacy-first monitoring.
          </p>
          <Link to={user ? '/' : '/auth'}>
            <Button size="lg" className="text-base px-8">
              {user ? 'Go to Dashboard' : 'Create Free Account'}
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center">
        <p className="text-xs text-muted-foreground font-formal">
          DRK College of Engineering — Vitals-Vision AI © {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
