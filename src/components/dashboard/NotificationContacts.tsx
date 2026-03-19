import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { UserPlus, Trash2, Phone, Mail, Shield, Users, Plus, X } from 'lucide-react';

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
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'Nurse' });

  const fetchContacts = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('notification_contacts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setContacts(data);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const handleAdd = async () => {
    if (!user || !form.name.trim()) return;
    if (!form.email.trim() && !form.phone.trim()) {
      toast({ title: 'Missing info', description: 'Provide email or phone.', variant: 'destructive' });
      return;
    }
    const { error } = await supabase.from('notification_contacts').insert({
      user_id: user.id,
      name: form.name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      role: form.role,
    });
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Contact added' });
      setForm({ name: '', email: '', phone: '', role: 'Nurse' });
      setShowForm(false);
      fetchContacts();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('notification_contacts').delete().eq('id', id);
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await supabase.from('notification_contacts').update({ is_active: !isActive }).eq('id', id);
    setContacts(prev => prev.map(c => c.id === id ? { ...c, is_active: !isActive } : c));
  };

  return (
    <Card className="glass-card neon-border border-0 overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-formal flex items-center justify-between">
          <span className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-accent/10">
              <Users className="h-3.5 w-3.5 text-accent" />
            </div>
            <span className="gradient-text">Alert Contacts</span>
          </span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowForm(!showForm)}>
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 text-primary" />}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-2 overflow-hidden"
            >
              <Input placeholder="Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="h-8 text-xs bg-muted/30 border-border/30" />
              <Select value={form.role} onValueChange={v => setForm(p => ({ ...p, role: v }))}>
                <SelectTrigger className="h-8 text-xs bg-muted/30 border-border/30"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nurse">Nurse</SelectItem>
                  <SelectItem value="Doctor">Doctor</SelectItem>
                  <SelectItem value="Emergency">Emergency</SelectItem>
                  <SelectItem value="Family">Family</SelectItem>
                </SelectContent>
              </Select>
              <Input placeholder="Email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="h-8 text-xs bg-muted/30 border-border/30" />
              <Input placeholder="Phone" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="h-8 text-xs bg-muted/30 border-border/30" />
              <Button onClick={handleAdd} size="sm" className="w-full text-xs h-7 gap-1 neon-border bg-primary/10 text-primary hover:bg-primary/20">
                <UserPlus className="h-3 w-3" /> Add Contact
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="py-6 text-center text-xs text-muted-foreground">Loading…</div>
        ) : contacts.length === 0 ? (
          <div className="py-6 text-center">
            <Shield className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />
            <p className="text-xs text-muted-foreground/60">No contacts configured</p>
          </div>
        ) : (
          <div className="space-y-2">
            {contacts.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  'flex items-center justify-between p-2 rounded-lg border',
                  c.is_active ? 'border-border/20 bg-muted/20' : 'border-border/10 bg-muted/10 opacity-50'
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-medium truncate">{c.name}</p>
                    <Badge variant="outline" className="text-[8px] px-1 py-0">{c.role}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {c.email && <span className="text-[9px] text-muted-foreground flex items-center gap-0.5"><Mail className="h-2.5 w-2.5" />{c.email}</span>}
                    {c.phone && <span className="text-[9px] text-muted-foreground flex items-center gap-0.5"><Phone className="h-2.5 w-2.5" />{c.phone}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 ml-2">
                  <Switch checked={c.is_active} onCheckedChange={() => toggleActive(c.id, c.is_active)} className="scale-75" />
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(c.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
