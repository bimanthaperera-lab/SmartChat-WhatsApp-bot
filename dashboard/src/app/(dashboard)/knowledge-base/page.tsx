'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, KnowledgeBaseEntry } from '@/lib/supabase';
import { useTenant } from '@/contexts/TenantContext';
import { Search, Plus, BookOpen, Edit2, Trash2, X, CheckCircle2, XCircle } from 'lucide-react';

const CATEGORIES = ['general', 'pricing', 'services', 'location', 'policies', 'other'];

export default function KnowledgeBasePage() {
  const { tenant } = useTenant();
  const [entries, setEntries] = useState<KnowledgeBaseEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<KnowledgeBaseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<KnowledgeBaseEntry | null>(null);
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formCategory, setFormCategory] = useState('general');
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchEntries = useCallback(async () => {
    if (!tenant) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('knowledge_base')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEntries((data as KnowledgeBaseEntry[]) || []);
    } catch (err) {
      console.error('Error fetching knowledge base:', err);
      showToast('Failed to load knowledge base entries', 'error');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // Filter entries by search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredEntries(entries);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredEntries(
        entries.filter(
          (e) =>
            e.question.toLowerCase().includes(q) ||
            e.answer.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q)
        )
      );
    }
  }, [searchQuery, entries]);

  const openAddModal = () => {
    setEditingEntry(null);
    setFormQuestion('');
    setFormAnswer('');
    setFormCategory('general');
    setModalOpen(true);
  };

  const openEditModal = (entry: KnowledgeBaseEntry) => {
    setEditingEntry(entry);
    setFormQuestion(entry.question);
    setFormAnswer(entry.answer);
    setFormCategory(entry.category);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingEntry(null);
  };

  const handleSave = async () => {
    if (!tenant || !formQuestion.trim() || !formAnswer.trim()) return;

    setSaving(true);
    try {
      if (editingEntry) {
        // Update
        const { error } = await supabase
          .from('knowledge_base')
          .update({
            question: formQuestion.trim(),
            answer: formAnswer.trim(),
            category: formCategory,
          })
          .eq('id', editingEntry.id)
          .eq('tenant_id', tenant.id);

        if (error) throw error;
        showToast('Entry updated successfully', 'success');
      } else {
        // Insert
        const { error } = await supabase
          .from('knowledge_base')
          .insert({
            tenant_id: tenant.id,
            question: formQuestion.trim(),
            answer: formAnswer.trim(),
            category: formCategory,
            is_active: true,
          });

        if (error) throw error;
        showToast('Entry added successfully', 'success');
      }

      closeModal();
      fetchEntries();
    } catch (err) {
      console.error('Error saving entry:', err);
      showToast('Failed to save entry', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!tenant) return;
    try {
      const { error } = await supabase
        .from('knowledge_base')
        .delete()
        .eq('id', id)
        .eq('tenant_id', tenant.id);

      if (error) throw error;
      showToast('Entry deleted', 'success');
      setDeleteId(null);
      fetchEntries();
    } catch (err) {
      console.error('Error deleting entry:', err);
      showToast('Failed to delete entry', 'error');
    }
  };

  const toggleActive = async (entry: KnowledgeBaseEntry) => {
    if (!tenant) return;
    try {
      const { error } = await supabase
        .from('knowledge_base')
        .update({ is_active: !entry.is_active })
        .eq('id', entry.id)
        .eq('tenant_id', tenant.id);

      if (error) throw error;
      fetchEntries();
    } catch (err) {
      console.error('Error toggling status:', err);
    }
  };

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
        <h1 className="page-title">Knowledge Base</h1>
        <p className="page-subtitle">
          Manage your bot&apos;s Q&amp;A responses
        </p>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-bar" style={{ marginBottom: 0, flex: 1 }}>
          <div className="search-input-wrapper">
            <span className="search-icon"><Search size={16} /></span>
            <input
              type="text"
              className="search-input"
              placeholder="Search questions, answers, or categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={18} /> Add Entry
        </button>
      </div>

      {/* Table */}
      <div className="glass-card">
        {filteredEntries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><BookOpen size={32} strokeWidth={1.5} /></div>
            <h3 className="empty-state-title">No entries found</h3>
            <p className="empty-state-text">
              {searchQuery
                ? 'No entries match your search. Try a different query.'
                : 'Add your first knowledge base entry to get started.'}
            </p>
            {!searchQuery && (
              <button className="btn btn-primary" onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '0 auto' }}>
                <Plus size={18} /> Add First Entry
              </button>
            )}
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Answer</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td style={{ maxWidth: '250px' }}>
                      {entry.question.length > 80
                        ? entry.question.substring(0, 80) + '...'
                        : entry.question}
                    </td>
                    <td style={{ maxWidth: '300px' }}>
                      {entry.answer.length > 100
                        ? entry.answer.substring(0, 100) + '...'
                        : entry.answer}
                    </td>
                    <td>
                      <span className="table-badge badge-category">
                        {entry.category}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`table-badge ${entry.is_active ? 'badge-active' : 'badge-inactive'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleActive(entry)}
                      >
                        {entry.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="toolbar-actions">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditModal(entry)}
                          style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Edit2 size={14} /> Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteId(entry.id)}
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingEntry ? 'Edit Entry' : 'Add New Entry'}
              </h3>
              <button className="modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Question</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., What are the admission requirements?"
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Answer</label>
                <textarea
                  className="form-textarea"
                  placeholder="Enter the bot's response..."
                  value={formAnswer}
                  onChange={(e) => setFormAnswer(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving || !formQuestion.trim() || !formAnswer.trim()}
              >
                {saving ? 'Saving...' : editingEntry ? 'Update' : 'Add Entry'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Confirm Delete</h3>
              <button className="modal-close" onClick={() => setDeleteId(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Are you sure you want to delete this knowledge base entry? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(deleteId)}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.type}`} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />} 
          {toast.message}
        </div>
      )}
    </div>
  );
}
