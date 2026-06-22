'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, Conversation } from '@/lib/supabase';
import { useTenant } from '@/contexts/TenantContext';
import { Search, MessageSquare } from 'lucide-react';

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

export default function ConversationsPage() {
  const { tenant } = useTenant();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchConversations = useCallback(async () => {
    if (!tenant) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setConversations((data as Conversation[]) || []);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Filter by phone
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredConversations(
        conversations.filter(
          (c) =>
            c.phone.toLowerCase().includes(q) ||
            (c.user_message && c.user_message.toLowerCase().includes(q)) ||
            (c.bot_reply && c.bot_reply.toLowerCase().includes(q))
        )
      );
    }
  }, [searchQuery, conversations]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <h1 className="page-title">Conversations</h1>
        <p className="page-subtitle">
          View recent bot conversations
        </p>
      </div>

      {/* Search */}
      <div className="search-bar">
        <div className="search-input-wrapper">
          <span className="search-icon"><Search size={16} /></span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by phone number or message..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Chat List */}
      {filteredConversations.length === 0 ? (
        <div className="glass-card">
          <div className="empty-state">
            <div className="empty-state-icon"><MessageSquare size={32} strokeWidth={1.5} /></div>
            <h3 className="empty-state-title">No conversations found</h3>
            <p className="empty-state-text">
              {searchQuery
                ? 'No conversations match your search.'
                : 'Conversations will appear here once users start messaging your bot.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="chat-list">
          {filteredConversations.map((conv) => (
            <div key={conv.id} className="chat-item">
              <div className="chat-meta">
                <span className="chat-phone">{conv.phone}</span>
                <span className="chat-time">{formatDate(conv.created_at)}</span>
              </div>

              {conv.user_message && (
                <div className="chat-bubble user">
                  <div className="chat-bubble-label">User</div>
                  {conv.user_message}
                </div>
              )}

              {conv.bot_reply && (
                <div className="chat-bubble bot">
                  <div className="chat-bubble-label">Bot</div>
                  {conv.bot_reply}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
