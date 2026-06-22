'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getCurrentUser } from '@/lib/auth';
import { useTenant } from '@/contexts/TenantContext';
import { Building2, Activity, User, Info } from 'lucide-react';

export default function SettingsPage() {
  const { tenant, loading: tenantLoading } = useTenant();
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [convoCount, setConvoCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = await getCurrentUser();
        setUserEmail(user?.email || '');

        if (tenant) {
          const [convRes, studRes] = await Promise.all([
            supabase
              .from('conversations')
              .select('id', { count: 'exact', head: true })
              .eq('tenant_id', tenant.id),
            supabase
              .from('students')
              .select('id', { count: 'exact', head: true })
              .eq('tenant_id', tenant.id),
          ]);
          setConvoCount(convRes.count || 0);
          setStudentCount(studRes.count || 0);
        }
      } catch (err) {
        console.error('Error fetching settings data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!tenantLoading) {
      fetchData();
    }
  }, [tenant, tenantLoading]);

  if (tenantLoading || loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account and business settings</p>
      </div>

      {/* Business Info */}
      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <div className="glass-card-header">
          <h2 className="glass-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Building2 size={24} color="var(--accent-purple)" />
            Business Profile
          </h2>
        </div>

        <div className="settings-grid">
          <div className="settings-row">
            <span className="settings-label">Business Name</span>
            <span className="settings-value">{tenant?.name || '—'}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">WhatsApp Instance</span>
            <span className="settings-value">
              <span className="table-phone">{tenant?.whatsapp_instance || '—'}</span>
            </span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Plan</span>
            <span className="settings-value">
              <span className="table-badge badge-category" style={{ textTransform: 'capitalize' }}>
                {tenant?.plan || 'Free'}
              </span>
            </span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Status</span>
            <span className="settings-value">
              <span className={`table-badge ${tenant?.is_active ? 'badge-active' : 'badge-inactive'}`}>
                <span style={{
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: tenant?.is_active ? 'var(--accent-green)' : 'var(--accent-red)',
                  marginRight: '6px',
                }} />
                {tenant?.is_active ? 'Active' : 'Inactive'}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Usage Stats */}
      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <div className="glass-card-header">
          <h2 className="glass-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={24} color="var(--accent-green)" />
            System Status
          </h2>
        </div>

        <div className="settings-grid">
          <div className="settings-row">
            <span className="settings-label">Total Conversations</span>
            <span className="settings-value">{convoCount}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Total Students</span>
            <span className="settings-value">{studentCount}</span>
          </div>
        </div>
      </div>

      {/* Account Section */}
      <div className="glass-card">
        <div className="glass-card-header">
          <h2 className="glass-card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={24} color="var(--accent-orange)" />
            Account Info
          </h2>
        </div>

        <div className="settings-grid">
          <div className="settings-row">
            <span className="settings-label">Email</span>
            <span className="settings-value">{userEmail}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Tenant ID</span>
            <span className="settings-value">
              <span className="table-phone" style={{ fontSize: '0.75rem' }}>
                {tenant?.id || '—'}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
