'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, Student } from '@/lib/supabase';
import { useTenant } from '@/contexts/TenantContext';
import { Search, Plus, Users, Edit2, Trash2, X, CheckCircle2, XCircle } from 'lucide-react';

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function StudentsPage() {
  const { tenant } = useTenant();
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchStudents = useCallback(async () => {
    if (!tenant) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents((data as Student[]) || []);
    } catch (err) {
      console.error('Error fetching students:', err);
      showToast('Failed to load students', 'error');
    } finally {
      setLoading(false);
    }
  }, [tenant]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Filter
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredStudents(students);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredStudents(
        students.filter(
          (s) =>
            (s.name && s.name.toLowerCase().includes(q)) ||
            s.phone.toLowerCase().includes(q) ||
            (s.email && s.email.toLowerCase().includes(q))
        )
      );
    }
  }, [searchQuery, students]);

  const openAddModal = () => {
    setEditingStudent(null);
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormName(student.name || '');
    setFormPhone(student.phone);
    setFormEmail(student.email || '');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingStudent(null);
  };

  const handleSave = async () => {
    if (!tenant || !formPhone.trim()) return;

    setSaving(true);
    try {
      if (editingStudent) {
        const { error } = await supabase
          .from('students')
          .update({
            name: formName.trim() || null,
            phone: formPhone.trim(),
            email: formEmail.trim() || null,
          })
          .eq('id', editingStudent.id)
          .eq('tenant_id', tenant.id);

        if (error) throw error;
        showToast('Student updated successfully', 'success');
      } else {
        const { error } = await supabase
          .from('students')
          .insert({
            tenant_id: tenant.id,
            name: formName.trim() || null,
            phone: formPhone.trim(),
            email: formEmail.trim() || null,
          });

        if (error) throw error;
        showToast('Student added successfully', 'success');
      }

      closeModal();
      fetchStudents();
    } catch (err) {
      console.error('Error saving student:', err);
      showToast('Failed to save student', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!tenant) return;
    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id)
        .eq('tenant_id', tenant.id);

      if (error) throw error;
      showToast('Student deleted', 'success');
      setDeleteId(null);
      fetchStudents();
    } catch (err) {
      console.error('Error deleting student:', err);
      showToast('Failed to delete student', 'error');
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
        <h1 className="page-title">Customers</h1>
        <p className="page-subtitle">Manage registered customers</p>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-bar" style={{ marginBottom: 0, flex: 1 }}>
          <div className="search-input-wrapper">
            <span className="search-icon"><Search size={16} /></span>
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, phone, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <button className="btn btn-primary" onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={18} /> Add Customer
        </button>
      </div>

      {/* Table */}
      <div className="glass-card">
        {filteredStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Users size={32} strokeWidth={1.5} /></div>
            <h3 className="empty-state-title">No customers found</h3>
            <p className="empty-state-text">
              {searchQuery
                ? 'No customers match your search.'
                : 'Add your first customer to get started.'}
            </p>
            {!searchQuery && (
              <button className="btn btn-primary" onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '0 auto' }}>
                <Plus size={18} /> Add First Customer
              </button>
            )}
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name || '—'}</td>
                    <td>
                      <span className="table-phone">{student.phone}</span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {student.email || '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {formatDate(student.created_at)}
                    </td>
                    <td>
                      <div className="toolbar-actions">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditModal(student)}
                          style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Edit2 size={14} /> Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteId(student.id)}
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
                {editingStudent ? 'Edit Customer' : 'Add New Customer'}
              </h3>
              <button className="modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Student name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., +94771234567"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="student@example.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving || !formPhone.trim()}
              >
                {saving ? 'Saving...' : editingStudent ? 'Update' : 'Add Customer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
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
                Are you sure you want to delete this customer? This action cannot be undone.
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
