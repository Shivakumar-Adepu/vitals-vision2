import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Plus, Trash2, Mail, Phone, User, Shield, Save, X, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface NotificationContact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  is_active: boolean;
}

export function NotificationContacts() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [contacts, setContacts] = useState<NotificationContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Nurse',
  });

  useEffect(() => {
    if (!user) return;
    fetchContacts();
  }, [user]);

  const fetchContacts = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('notification_contacts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setContacts(data as any as NotificationContact[]);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!user || !formData.name || (!formData.email && !formData.phone)) {
      toast({ title: 'Error', description: 'Name and at least email or phone required', variant: 'destructive' });
      return;
    }

    setSaving(true);
    const { error } = await supabase.from('notification_contacts').insert({
      user_id: user.id,
      name: formData.name,
      email: formData.email || null,
      phone: formData.phone || null,
      role: formData.role,
    } as any);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Contact added', description: `${formData.name} will receive alert notifications` });
      setFormData({ name: '', email: '', phone: '', role: 'Nurse' });
      setShowForm(false);
      fetchContacts();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('notification_contacts').delete().eq('id', id);
    setContacts(prev => prev.filter(c => c.id !== id));
    toast({ title: 'Contact removed' });
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await supabase.from('notification_contacts').update({ is_active: !isActive } as any).eq('id', id);
    setContacts(prev => prev.map(c => c.id === id ? { ...c, is_active: !isActive } : c));
  };

  return (
    <Card className="glass-card border-0 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-warning/5 via-transparent to-primary/5 pointer-events-none" />
      <CardHeader className="pb-3 relative">
        <CardTitle className="flex items-center justify-between font-formal text-base">
          <span className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-warning/10">
              <Bell className="h-4 w-4 text-warning" />
            </div>
            Alert Notifications
          </span>
          <Button
            size="sm"
            variant={showForm ? 'outline' : 'default'}
            className="text-xs gap-1 h-7"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            {showForm ? 'Cancel' : 'Add Contact'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 relative">
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-3 p-4 rounded-xl bg-muted/50 border border-border/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Name *</Label>
                    <Input
                      placeholder="Dr. Smith"
                      value={formData.name}
                      onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Role</Label>
                    <Select value={formData.role} onValueChange={v => setFormData(p => ({ ...p, role: v }))}>
                      <SelectTrigger className="h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Nurse">Nurse</SelectItem>
                        <SelectItem value="Doctor">Doctor</SelectItem>
                        <SelectItem value="Specialist">Specialist</SelectItem>
                        <SelectItem value="Admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs flex items-center gap-1"><Mail className="h-3 w-3" /> Email</Label>
                    <Input
                      type="email"
                      placeholder="nurse@hospital.com"
                      value={formData.email}
                      onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs flex items-center gap-1"><Phone className="h-3 w-3" /> Phone</Label>
                    <Input
                      type="tel"
                      placeholder="+1234567890"
                      value={formData.phone}
                      onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
                <Button onClick={handleAdd} size="sm" className="w-full gap-2" disabled={saving}>
                  {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                  Save Contact
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-6">
            <Shield className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No contacts yet</p>
            <p className="text-xs text-muted-foreground/60">Add nurse or doctor contacts to receive instant alerts</p>
          </div>
        ) : (
          <div className="space-y-2">
            {contacts.map((contact, i) => (
              <motion.div
                key={contact.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-card/80 border border-border/50 hover:border-primary/20 transition-all group"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{contact.name}</p>
                    <Badge variant="secondary" className="text-[9px] shrink-0">{contact.role}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    {contact.email && (
                      <span className="flex items-center gap-1 truncate">
                        <Mail className="h-2.5 w-2.5" /> {contact.email}
                      </span>
                    )}
                    {contact.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-2.5 w-2.5" /> {contact.phone}
                      </span>
                    )}
                  </div>
                </div>
                <Switch
                  checked={contact.is_active}
                  onCheckedChange={() => toggleActive(contact.id, contact.is_active)}
                  className="shrink-0"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                  onClick={() => handleDelete(contact.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}

        <p className="text-[10px] text-muted-foreground/60 text-center">
          Active contacts receive instant email and in-app alert notifications when detections are triggered
        </p>
      </CardContent>
    </Card>
  );
}
