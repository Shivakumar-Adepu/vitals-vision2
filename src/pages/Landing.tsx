import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, Shield, Zap, BarChart3, Eye, AlertTriangle, Smartphone,
  ArrowRight, CheckCircle2, Heart, Monitor,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { PageTransition, staggerItem } from '@/components/PageTransition';

const features = [
  {
    icon: Eye,
    title: 'AI Fall Detection',
    description: 'CNN-LSTM powered pose estimation detects falls in real-time using MediaPipe skeleton mapping.',
    color: 'from-primary/20 to-primary/5',
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  {
    icon: Shield,
    title: 'Privacy-Preserving',
    description: 'Only skeleton data is processed — raw video never leaves the device. Zero patient exposure.',
    color: 'from-success/20 to-success/5',
    iconBg: 'bg-success/10',
    iconColor: 'text-success',
  },
  {
    icon: Zap,
    title: 'Real-Time Alerts',
    description: 'WebSocket-powered emergency alerts reach your dashboard within milliseconds of detection.',
    color: 'from-warning/20 to-warning/5',
    iconBg: 'bg-warning/10',
    iconColor: 'text-warning',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Vitals',
    description: 'Track respiratory rates, movement patterns, and emergency history with interactive charts.',
    color: 'from-primary/20 to-primary/5',
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  {
    icon: AlertTriangle,
    title: 'Seizure Detection',
    description: 'Advanced posture analysis for seizure events and respiratory distress beyond fall detection.',
    color: 'from-destructive/20 to-destructive/5',
    iconBg: 'bg-destructive/10',
    iconColor: 'text-destructive',
  },
  {
    icon: Smartphone,
    title: 'Mobile Camera Pairing',
    description: 'Scan a QR code to instantly stream your mobile camera via WebRTC for bedside monitoring.',
    color: 'from-accent/40 to-accent/10',
    iconBg: 'bg-accent',
    iconColor: 'text-accent-foreground',
  },
];

const stats = [
  { value: '<200ms', label: 'Detection Speed' },
  { value: '99.2%', label: 'Accuracy Rate' },
  { value: '33', label: 'Body Landmarks' },
  { value: '24/7', label: 'Monitoring' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <PageTransition>
      <div className="min-h-screen" style={{ background: 'var(--gradient-surface)' }}>
        {/* Nav */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="border-b border-border/40 bg-card/60 backdrop-blur-md sticky top-0 z-50"
        >
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md" style={{ boxShadow: '0 4px 14px -3px hsl(221 83% 53% / 0.4)' }}>
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold font-formal gradient-text">Vitals-Vision AI</span>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link to="/">
                  <Button className="gap-2">
                    Go to Dashboard <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth">
                    <Button variant="ghost">Sign In</Button>
                  </Link>
                  <Link to="/auth">
                    <Button className="gap-2">
                      Get Started <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </motion.header>

        {/* Hero */}
        <section className="container mx-auto px-4 pt-20 pb-16 text-center relative overflow-hidden">
          {/* Decorative blobs */}
          <div className="absolute top-10 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-success/8 rounded-full blur-3xl pointer-events-none" />

          <motion.div className="max-w-4xl mx-auto relative" variants={staggerItem}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium mb-8"
            >
              <Heart className="h-4 w-4 animate-pulse" />
              AI-Powered Healthcare Monitoring
              <Badge variant="secondary" className="text-[10px] ml-1">v2.0</Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-7xl font-bold font-formal text-foreground mb-6 leading-[1.1] tracking-tight"
            >
              Non-Invasive Patient{' '}
              <span className="gradient-text">Monitoring</span>{' '}
              <br className="hidden sm:block" />
              for the Golden Hour
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              Using MediaPipe pose estimation and deep learning to detect falls, seizures, and respiratory distress — preserving patient privacy with skeleton-only processing.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to={user ? '/' : '/auth'}>
                <Button size="lg" className="text-base px-8 gap-2 shadow-lg hover:shadow-xl transition-shadow" style={{ boxShadow: '0 4px 14px -3px hsl(221 83% 53% / 0.4)' }}>
                  {user ? 'Open Dashboard' : 'Get Started Free'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="text-base px-8 gap-2">
                  <Monitor className="h-4 w-4" />
                  See How It Works
                </Button>
              </a>
            </motion.div>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-16 max-w-3xl mx-auto"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="glass-card rounded-xl px-4 py-4 text-center">
                  <p className="text-2xl font-bold font-formal gradient-text">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Features */}
        <section id="features" className="container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <Badge variant="outline" className="mb-4 text-xs border-primary/20 text-primary">Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold font-formal">
              Everything You Need for{' '}
              <span className="gradient-text">Smart Monitoring</span>
            </h2>
            <p className="text-muted-foreground mt-3 max-w-lg mx-auto">
              Built with cutting-edge AI, designed for healthcare professionals who value patient safety and privacy.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <Card className="glass-card card-hover border-0 h-full overflow-hidden group relative">
                  <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />
                  <CardContent className="p-6 relative">
                    <div className={`w-12 h-12 rounded-xl ${f.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <f.icon className={`h-6 w-6 ${f.iconColor}`} />
                    </div>
                    <h3 className="text-lg font-semibold font-formal mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <Badge variant="outline" className="mb-4 text-xs border-primary/20 text-primary">Process</Badge>
            <h2 className="text-3xl font-bold font-formal">How It Works</h2>
          </motion.div>

          <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Connect Camera', desc: 'Use your device camera or pair a mobile phone via QR code.' },
              { step: '02', title: 'AI Analyzes Poses', desc: 'MediaPipe maps 33 body landmarks in real-time, detecting posture changes.' },
              { step: '03', title: 'Instant Alerts', desc: 'Falls, seizures, and distress trigger immediate dashboard + mobile alerts.' },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.12 }}
                className="glass-card rounded-xl p-6 text-center relative"
              >
                <span className="text-4xl font-bold font-formal gradient-text opacity-60">{item.step}</span>
                <h3 className="text-base font-semibold font-formal mt-2 mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
                {i < 2 && (
                  <ArrowRight className="hidden sm:block absolute -right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/40" />
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-2xl p-10 md:p-16 text-center"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
              backgroundImage: 'radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)',
              backgroundSize: '30px 30px',
            }} />
            <div className="relative">
              <CheckCircle2 className="h-10 w-10 text-primary-foreground/80 mx-auto mb-4" />
              <h2 className="text-3xl md:text-4xl font-bold font-formal text-primary-foreground mb-4">
                Ready to Transform Patient Safety?
              </h2>
              <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
                Deploy Vitals-Vision AI in your ward today. No wearables, no cameras storing footage — just intelligent, privacy-first monitoring.
              </p>
              <Link to={user ? '/' : '/auth'}>
                <Button size="lg" variant="secondary" className="text-base px-8 gap-2 shadow-lg">
                  {user ? 'Go to Dashboard' : 'Create Free Account'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/40 py-8">
          <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center">
                <Activity className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="text-sm font-formal text-muted-foreground">Vitals-Vision AI</span>
            </div>
            <p className="text-xs text-muted-foreground">
              DRK College of Engineering © {new Date().getFullYear()}. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
