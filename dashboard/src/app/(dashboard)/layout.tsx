'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isSupabaseConfigured, Tenant } from '@/lib/supabase';
import Sidebar from '@/components/Sidebar';
import { Settings, ClipboardList, Lightbulb } from 'lucide-react';
import { TenantProvider } from '@/contexts/TenantContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [setupRequired, setSetupRequired] = useState(false);

  useEffect(() => {
    // Check if Supabase is configured before doing anything
    if (!isSupabaseConfigured()) {
      setSetupRequired(true);
      setLoading(false);
      return;
    }

    const checkAuth = async () => {
      try {
        // Dynamic import to avoid crash when not configured
        const { getCurrentUser, getTenantForUser } = await import('@/lib/auth');
        const { supabase } = await import('@/lib/supabase');

        const user = await getCurrentUser();
        if (!user) {
          router.push('/login');
          return;
        }
        setUserEmail(user.email || '');

        const tenantData = await getTenantForUser();
        setTenant(tenantData);
        setLoading(false);

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          (event) => {
            if (event === 'SIGNED_OUT') {
              router.push('/login');
            }
          }
        );

        return () => subscription.unsubscribe();
      } catch (err) {
        const message = err instanceof Error ? err.message : '';
        if (message === 'SUPABASE_NOT_CONFIGURED') {
          setSetupRequired(true);
          setLoading(false);
        } else {
          router.push('/login');
        }
      }
    };

    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  // Show setup guide if Supabase is not configured
  if (setupRequired) {
    return (
      <div className="login-container">
        <div className="login-card" style={{ maxWidth: '560px' }}>
          <div className="login-logo">
            <Settings size={32} color="white" />
          </div>
          <h1 className="login-title">Setup Required</h1>
          <p className="login-subtitle" style={{ marginBottom: '1.5rem' }}>
            Supabase credentials are not configured yet. Follow these steps:
          </p>

          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem',
            marginBottom: '1rem',
            fontSize: '0.85rem',
            lineHeight: '2',
          }}>
            <div style={{ color: 'var(--accent-green)', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ClipboardList size={18} /> Steps:
            </div>
            <div style={{ color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--accent-purple)' }}>1.</strong> Create a Supabase project at{' '}
              <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" 
                style={{ color: 'var(--accent-green)' }}>supabase.com</a>
              <br />
              <strong style={{ color: 'var(--accent-purple)' }}>2.</strong> Run the SQL files in Supabase SQL Editor:
              <br />
              <span style={{ paddingLeft: '1.2rem', display: 'inline-block' }}>
                schema.sql → indexes.sql → rls_policies.sql → seed.sql
              </span>
              <br />
              <strong style={{ color: 'var(--accent-purple)' }}>3.</strong> Copy your credentials from Settings → API
              <br />
              <strong style={{ color: 'var(--accent-purple)' }}>4.</strong> Create{' '}
              <code style={{
                background: 'var(--bg-surface)',
                padding: '0.15rem 0.4rem',
                borderRadius: '4px',
                color: 'var(--accent-orange)',
                fontSize: '0.8rem',
              }}>.env.local</code>{' '}
              in the dashboard folder:
            </div>
          </div>

          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            marginBottom: '1.5rem',
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            color: 'var(--accent-green)',
            lineHeight: '1.8',
            overflowX: 'auto',
          }}>
            NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co<br />
            NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
          </div>

          <div style={{
            background: 'rgba(255, 159, 67, 0.1)',
            border: '1px solid rgba(255, 159, 67, 0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            fontSize: '0.8rem',
            color: 'var(--accent-orange)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Lightbulb size={18} /> 
            <span>
              After creating <strong>.env.local</strong>, restart the dev server with{' '}
              <code style={{ background: 'var(--bg-surface)', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>
                npm run dev
              </code>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TenantProvider>
      <div className="dashboard-layout">
        <Sidebar tenant={tenant} userEmail={userEmail} />
        <main className="main-content page-enter">
          {children}
        </main>
      </div>
    </TenantProvider>
  );
}
