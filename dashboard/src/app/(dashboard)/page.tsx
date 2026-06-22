'use client';

import { useEffect, useState } from 'react';
import { supabase, Conversation } from '@/lib/supabase';
import { useTenant } from '@/contexts/TenantContext';
import { Users, MessageSquare, BookOpen, Inbox, Building2 } from 'lucide-react';

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }) + ' at ' + date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export default function DashboardPage() {
  const { tenant, loading: tenantLoading } = useTenant();
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalConversations, setTotalConversations] = useState(0);
  const [totalKbEntries, setTotalKbEntries] = useState(0);
  const [todayMessages, setTodayMessages] = useState(0);
  const [recentConversations, setRecentConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tenantLoading) return;

    if (!tenant) {
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      try {
        setLoading(true);

        // Fetch counts in parallel
        const [studentsRes, convsRes, kbRes, todayRes, recentRes] = await Promise.all([
          supabase
            .from('students')
            .select('id', { count: 'exact', head: true })
            .eq('tenant_id', tenant.id),
          supabase
            .from('conversations')
            .select('id', { count: 'exact', head: true })
            .eq('tenant_id', tenant.id),
          supabase
            .from('knowledge_base')
            .select('id', { count: 'exact', head: true })
            .eq('tenant_id', tenant.id),
          supabase
            .from('conversations')
            .select('id', { count: 'exact', head: true })
            .eq('tenant_id', tenant.id)
            .gte('created_at', new Date().toISOString().split('T')[0]),
          supabase
            .from('conversations')
            .select('*')
            .eq('tenant_id', tenant.id)
            .order('created_at', { ascending: false })
            .limit(10),
        ]);

        setTotalStudents(studentsRes.count || 0);
        setTotalConversations(convsRes.count || 0);
        setTotalKbEntries(kbRes.count || 0);
        setTodayMessages(todayRes.count || 0);
        setRecentConversations((recentRes.data as Conversation[]) || []);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [tenant, tenantLoading]);

  if (tenantLoading || loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="page-enter" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="glass-card" style={{ maxWidth: '500px', textAlign: 'center', padding: '3rem' }}>
          <div style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
            <Building2 size={48} strokeWidth={1.5} style={{ margin: '0 auto' }} />
          </div>
          <h2 className="glass-card-title" style={{ marginBottom: '1rem' }}>No Business Linked</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.9rem' }}>
            Your account has not been linked to a business (tenant) yet. 
            <br /><br />
            Please go to Supabase Dashboard &rarr; Table Editor &rarr; <strong>tenants</strong> table, and set your user ID in the <code>owner_user_id</code> column.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Welcome back, {tenant?.name || 'User'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card purple">
          <div className="stat-card-header">
            <span className="stat-card-label">Total Customers</span>
            <div className="stat-card-icon"><Users size={20} /></div>
          </div>
          <div className="stat-card-value">{totalStudents}</div>
        </div>

        <div className="stat-card green">
          <div className="stat-card-header">
            <span className="stat-card-label">Total Conversations</span>
            <div className="stat-card-icon"><MessageSquare size={20} /></div>
          </div>
          <div className="stat-card-value">{totalConversations}</div>
        </div>

        <div className="stat-card orange">
          <div className="stat-card-header">
            <span className="stat-card-label">KB Entries</span>
            <div className="stat-card-icon"><BookOpen size={20} /></div>
          </div>
          <div className="stat-card-value">{totalKbEntries}</div>
        </div>

        <div className="stat-card blue">
          <div className="stat-card-header">
            <span className="stat-card-label">Today&apos;s Messages</span>
            <div className="stat-card-icon"><Inbox size={20} /></div>
          </div>
          <div className="stat-card-value">{todayMessages}</div>
        </div>
      </div>

      {/* Recent Conversations */}
      <div className="glass-card">
        <div className="glass-card-header">
          <h2 className="glass-card-title">Recent Conversations</h2>
        </div>

        {recentConversations.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><MessageSquare size={32} strokeWidth={1.5} /></div>
            <h3 className="empty-state-title">No conversations yet</h3>
            <p className="empty-state-text">
              Conversations will appear here once users start messaging your bot.
            </p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Phone</th>
                  <th>User Message</th>
                  <th>Bot Reply</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {recentConversations.map((conv) => (
                  <tr key={conv.id}>
                    <td>
                      <span className="table-phone">{conv.phone}</span>
                    </td>
                    <td>{conv.user_message || '—'}</td>
                    <td>{conv.bot_reply ? (conv.bot_reply.length > 60 ? conv.bot_reply.substring(0, 60) + '...' : conv.bot_reply) : '—'}</td>
                    <td>
                      <span className={`table-badge ${conv.status === 'replied' ? 'badge-active' : 'badge-inactive'}`}>
                        {conv.status}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {formatDate(conv.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
