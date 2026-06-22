'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from '@/lib/auth';
import { Tenant } from '@/lib/supabase';
import { 
  LayoutDashboard, 
  BookOpen, 
  MessageSquare, 
  Users, 
  Settings, 
  MessageCircle, 
  LogOut,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  tenant: Tenant | null;
  userEmail: string;
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { label: 'Knowledge Base', icon: BookOpen, href: '/knowledge-base' },
  { label: 'Conversations', icon: MessageSquare, href: '/conversations' },
  { label: 'Customers', icon: Users, href: '/students' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

export default function Sidebar({ tenant, userEmail }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await signOut();
      router.push('/login');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleNavClick = (href: string) => {
    router.push(href);
    setMobileOpen(false);
  };

  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : '?';

  return (
    <>
      <button
        className="mobile-menu-btn"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <MessageCircle size={28} color="white" />
          </div>
          <div className="sidebar-brand-text">
            <div className="sidebar-brand-name">
              {tenant?.name || 'Loading...'}
            </div>
            <div className="sidebar-brand-plan">
              {tenant?.plan || 'Free'} Plan
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-label">Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                className={`nav-item ${isActive(item.href) ? 'active' : ''}`}
                onClick={() => handleNavClick(item.href)}
                style={{ cursor: 'pointer' }}
              >
                <span className="nav-item-icon"><Icon size={20} /></span>
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Footer / User Info */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{userInitial}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">
                {tenant?.name || 'User'}
              </div>
              <div className="sidebar-user-email">{userEmail}</div>
            </div>
          </div>
          <button
            className="logout-btn"
            onClick={handleLogout}
            disabled={loggingOut}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {loggingOut ? 'Signing out...' : <><LogOut size={18} /> Sign Out</>}
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="modal-overlay"
          style={{ zIndex: 99 }}
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}
