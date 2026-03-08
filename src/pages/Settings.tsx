import { useState, useEffect } from 'react';
import { Header } from '@/components/dashboard/Header';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Bell, BellOff, Mail, Smartphone, AlertTriangle, Brain, Wind, Save } from 'lucide-react';

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [muted, setMuted] = useState(false);
  const [fallThreshold, setFallThreshold] = useState(0.80);
  const [seizureThreshold, setSeizureThreshold] = useState(0.80);
  const [respiratoryThreshold, setRespiratoryThreshold] = useState(0.80);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setMuted(data.muted);
          setFallThreshold(Number(data.fall_threshold));
          setSeizureThreshold(Number(data.seizure_threshold));
          setRespiratoryThreshold(Number(data.respiratory_threshold));
          setEmailAlerts(data.email_alerts);
          setPushAlerts(data.push_alerts);
        }
        setLoading(false);
      });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('notification_settings')
      .update({
        muted,
        fall_threshold: fallThreshold,
        seizure_threshold: seizureThreshold,
        respiratory_threshold: respiratoryThreshold,
        email_alerts: emailAlerts,
        push_alerts: pushAlerts,
      })
      .eq('user_id', user.id);

    if (error) {
      toast({ title: 'Error saving', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Settings saved', description: 'Your notification preferences have been updated.' });
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <h2 className="text-2xl font-bold font-formal mb-6">Notification Settings</h2>

        {/* Master Mute */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="font-formal text-lg flex items-center gap-2">
              {muted ? <BellOff className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
              Master Notification Control
            </CardTitle>
            <CardDescription>Mute all alerts across the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Label htmlFor="mute-all">Mute All Notifications</Label>
              <Switch id="mute-all" checked={muted} onCheckedChange={setMuted} />
            </div>
          </CardContent>
        </Card>

        {/* Thresholds */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="font-formal text-lg">Alert Confidence Thresholds</CardTitle>
            <CardDescription>Set minimum confidence % to trigger each alert type</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" /> Fall Detection
                </Label>
                <span className="text-sm font-medium">{Math.round(fallThreshold * 100)}%</span>
              </div>
              <Slider
                value={[fallThreshold * 100]}
                onValueChange={([v]) => setFallThreshold(v / 100)}
                min={50}
                max={99}
                step={1}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Brain className="h-4 w-4 text-warning" /> Seizure Detection
                </Label>
                <span className="text-sm font-medium">{Math.round(seizureThreshold * 100)}%</span>
              </div>
              <Slider
                value={[seizureThreshold * 100]}
                onValueChange={([v]) => setSeizureThreshold(v / 100)}
                min={50}
                max={99}
                step={1}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Wind className="h-4 w-4 text-primary" /> Respiratory Distress
                </Label>
                <span className="text-sm font-medium">{Math.round(respiratoryThreshold * 100)}%</span>
              </div>
              <Slider
                value={[respiratoryThreshold * 100]}
                onValueChange={([v]) => setRespiratoryThreshold(v / 100)}
                min={50}
                max={99}
                step={1}
              />
            </div>
          </CardContent>
        </Card>

        {/* Delivery Methods */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="font-formal text-lg">Delivery Methods</CardTitle>
            <CardDescription>Choose how you receive alert notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-alerts" className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> Email Alerts
              </Label>
              <Switch id="email-alerts" checked={emailAlerts} onCheckedChange={setEmailAlerts} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="push-alerts" className="flex items-center gap-2">
                <Smartphone className="h-4 w-4" /> Push Notifications
              </Label>
              <Switch id="push-alerts" checked={pushAlerts} onCheckedChange={setPushAlerts} />
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={saving || loading} className="w-full gap-2">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </main>
    </div>
  );
}
