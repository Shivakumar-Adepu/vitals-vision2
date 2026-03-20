import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Activity, Shield, Zap, BarChart3, Eye, AlertTriangle, Smartphone,
  ArrowRight, Heart, Monitor, Scan, Radio, Cpu, Lock, Waves, ChevronRight,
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
    description: 'CNN-LSTM powered pose estimation detects falls in real-time using 33-point MediaPipe skeleton mapping.',
    accent: 'primary',
  },
  {
    icon: Shield,
    title: 'Privacy-Preserving',
    description: 'Only skeleton data is processed — raw video never leaves the device. Zero patient exposure.',
    accent: 'success',
  },
  {
    icon: Zap,
    title: 'Real-Time Alerts',
    description: 'Instant emergency alerts reach your dashboard within milliseconds via real-time data sync.',
    accent: 'warning',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Vitals',
    description: 'Track respiratory rates, movement patterns, and emergency history with interactive charts.',
    accent: 'primary',
  },
  {
    icon: Scan,
    title: 'Multi-Patient Monitoring',
    description: 'Monitor entire wards simultaneously. Each patient gets independent skeleton tracking and QR pairing.',
    accent: 'secondary',
  },
  {
    icon: Monitor,
    title: 'CCTV Integration',
    description: 'Connect hospital IP cameras directly. Supports MJPEG, HLS, and WebRTC proxy streams.',
    accent: 'accent',
  },
];

const stats = [
  { value: '<200ms', label: 'Detection', icon: Zap },
  { value: '99.2%', label: 'Accuracy', icon: Cpu },
  { value: '33', label: 'Landmarks', icon: Radio },
  { value: '24/7', label: 'Uptime', icon: Lock },
];

const easeDecel: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Landing() {
  const { user } = useAuth();
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.96]);

  return (
    <PageTransition>
      <div className="min-h-screen grid-bg" style={{ background: 'var(--gradient-surface)' }}>
        {/* Nav */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: easeDecel }}
          className="border-b border-border/10 bg-card/30 backdrop-blur-xl sticky top-0 z-50"
        >
          <div className="h-[1px] w-full" style={{ background: 'var(--gradient-primary)' }} />
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-primary/10 neon-border flex items-center justify-center">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-success rounded-full animate-status-pulse" />
              </div>
              <div>
                <span className="text-sm font-bold font-formal gradient-text tracking-wider">VITALS-VISION</span>
                <p className="text-[8px] text-muted-foreground/40 tracking-[0.2em] uppercase">AI Healthcare</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {user ? (
                <Link to="/">
                  <Button size="sm" className="gap-1.5 text-xs neon-border bg-primary/10 text-primary hover:bg-primary/20">
                    Dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth">
                    <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground">Sign In</Button>
                  </Link>
                  <Link to="/auth">
                    <Button size="sm" className="gap-1.5 text-xs neon-border bg-primary/10 text-primary hover:bg-primary/20">
                      Get Started <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </motion.header>

        {/* Hero */}
        <motion.section
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="container mx-auto px-4 pt-20 pb-16 text-center relative overflow-hidden"
        >
          {/* Ambient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-20 pointer-events-none" style={{ background: 'radial-gradient(circle, hsl(195 100% 50% / 0.15), transparent 70%)' }} />

          <motion.div className="max-w-4xl mx-auto relative" variants={staggerItem}>
            <motion.div
              initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.7, ease: easeDecel }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full neon-border text-[11px] font-medium mb-8 text-primary"
            >
              <Heart className="h-3.5 w-3.5 animate-pulse" />
              AI-Powered Healthcare Monitoring
              <Badge variant="secondary" className="text-[9px] ml-1 bg-muted/40">v2.0</Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8, delay: 0.1, ease: easeDecel }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-formal text-foreground mb-6 leading-[0.95] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Non-Invasive{' '}
              <span className="gradient-text">Skeleton</span>{' '}
              <br className="hidden sm:block" />
              Monitoring System
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.7, delay: 0.2, ease: easeDecel }}
              className="text-sm sm:text-base text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed"
              style={{ textWrap: 'pretty' }}
            >
              MediaPipe pose estimation with deep learning detects falls, seizures, and respiratory distress — skeleton-only processing for complete patient privacy.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: easeDecel }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <Link to={user ? '/' : '/auth'}>
                <Button size="lg" className="text-sm px-8 gap-2 neon-border bg-primary/15 text-primary hover:bg-primary/25 active:scale-[0.97] transition-transform">
                  {user ? 'Open Dashboard' : 'Start Monitoring'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="ghost" className="text-sm px-8 gap-2 text-muted-foreground hover:text-foreground">
                  <Waves className="h-4 w-4" />
                  Explore Features
                </Button>
              </a>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.7, delay: 0.5, ease: easeDecel }}
            className="mt-16 max-w-2xl mx-auto"
          >
            <div className="grid grid-cols-4 gap-2">
              {stats.map((stat) => (
                <div key={stat.label} className="glass-card neon-border rounded-xl px-3 py-3 text-center group hover:bg-primary/5 transition-colors">
                  <stat.icon className="h-3.5 w-3.5 text-primary/40 mx-auto mb-1.5 group-hover:text-primary transition-colors" />
                  <p className="text-lg sm:text-xl font-bold font-formal gradient-text">{stat.value}</p>
                  <p className="text-[9px] text-muted-foreground/50 mt-0.5 uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.section>

        {/* Features */}
        <section id="features" className="container mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: easeDecel }}
            className="text-center mb-14"
          >
            <h2 className="text-2xl sm:text-3xl font-bold font-formal mb-3">
              Intelligent{' '}
              <span className="gradient-text">Monitoring</span>{' '}
              Capabilities
            </h2>
            <p className="text-sm text-muted-foreground/60 max-w-md mx-auto">
              Enterprise-grade AI for healthcare professionals who value patient safety and privacy.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.07, ease: easeDecel }}
              >
                <Card className="glass-card neon-border border-0 h-full overflow-hidden group hover:bg-primary/[0.03] transition-colors active:scale-[0.98]">
                  <CardContent className="p-5 relative">
                    <div className={`w-10 h-10 rounded-xl bg-${f.accent}/10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
                      <f.icon className={`h-5 w-5 text-${f.accent}`} />
                    </div>
                    <h3 className="text-sm font-semibold font-formal mb-1.5">{f.title}</h3>
                    <p className="text-xs text-muted-foreground/60 leading-relaxed">{f.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: easeDecel }}
            className="text-center mb-10"
          >
            <h2 className="text-2xl font-bold font-formal">
              How It <span className="gradient-text">Works</span>
            </h2>
          </motion.div>

          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-3">
            {[
              { step: '01', title: 'Connect Camera', desc: 'Use device camera, pair mobile via QR, or connect hospital CCTV.', icon: Smartphone },
              { step: '02', title: 'AI Analyzes', desc: 'MediaPipe maps 33 body landmarks. Deep learning detects emergencies.', icon: Cpu },
              { step: '03', title: 'Instant Alerts', desc: 'Falls, seizures, and distress trigger immediate real-time alerts.', icon: AlertTriangle },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: easeDecel }}
                className="flex-1 glass-card neon-border rounded-xl p-5 relative group hover:bg-primary/[0.03] transition-colors"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl font-bold font-formal gradient-text opacity-40">{item.step}</span>
                  <item.icon className="h-4 w-4 text-primary/40" />
                </div>
                <h3 className="text-sm font-semibold font-formal mb-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground/50 leading-relaxed">{item.desc}</p>
                {i < 2 && (
                  <ChevronRight className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/20" />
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
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: easeDecel }}
            className="relative overflow-hidden rounded-2xl p-10 md:p-14 text-center glass-card neon-border"
          >
            {/* Ambient glow */}
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle, hsl(195 100% 50%), transparent 70%)' }} />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle, hsl(260 60% 55%), transparent 70%)' }} />

            <div className="relative">
              <h2 className="text-2xl md:text-3xl font-bold font-formal mb-3">
                Deploy in Your <span className="gradient-text">Hospital</span> Today
              </h2>
              <p className="text-sm text-muted-foreground/60 mb-8 max-w-lg mx-auto">
                No wearables, no cameras storing footage — intelligent, privacy-first monitoring that works with your existing infrastructure.
              </p>
              <Link to={user ? '/' : '/auth'}>
                <Button size="lg" className="text-sm px-8 gap-2 neon-border bg-primary/15 text-primary hover:bg-primary/25 active:scale-[0.97] transition-transform">
                  {user ? 'Go to Dashboard' : 'Create Free Account'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/10 py-6">
          <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary/10 neon-border flex items-center justify-center">
                <Activity className="h-3 w-3 text-primary" />
              </div>
              <span className="text-xs font-formal text-muted-foreground/50 tracking-wider">VITALS-VISION AI</span>
            </div>
            <p className="text-[10px] text-muted-foreground/30">
              DRK College of Engineering © {new Date().getFullYear()}
            </p>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
