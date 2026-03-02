import React, { useState, useEffect } from 'react';
import { membersService } from '../services/dataService';
import InputDialog from './InputDialog';
import ConfirmDialog from './ConfirmDialog';

interface MembersPanelProps {
  workspace: any;
  currentUserId: string;
  isOpen: boolean;
  onClose: () => void;
}

const ROLE_LABELS: Record<string, { label: string; emoji: string; color: string }> = {
  owner: { label: 'Dono', emoji: '👑', color: '#ffd700' },
  admin: { label: 'Admin', emoji: '🛡️', color: '#ff6b6b' },
  editor: { label: 'Editor', emoji: '✏️', color: '#4ecdc4' },
  viewer: { label: 'Viewer', emoji: '👁️', color: '#95a5a6' },
};

const ASSIGNABLE_ROLES = ['admin', 'editor', 'viewer'];

function MembersPanel({ workspace, currentUserId, isOpen, onClose }: MembersPanelProps) {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState('viewer');
  const [error, setError] = useState('');

  const currentUserRole = members.find(
    m => m.user_id === currentUserId
  )?.role || null;

  const canManage = currentUserRole === 'owner' || currentUserRole === 'admin';

  useEffect(() => {
    if (isOpen && workspace) {
      loadMembers();
    }
  }, [isOpen, workspace?.id]);

  const loadMembers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await membersService.getMembers(workspace.id);
      setMembers(data);
    } catch (err: any) {
      setError('Erro ao carregar membros');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (email: string) => {
    setError('');
    try {
      const newMember = await membersService.addMember(workspace.id, email, selectedRole);
      setMembers([...members, newMember]);
      setShowAddDialog(false);
      setSelectedRole('viewer');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Erro ao adicionar membro';
      setError(typeof message === 'string' ? message : message[0]);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    setError('');
    try {
      const updated = await membersService.updateRole(workspace.id, memberId, newRole);
      setMembers(members.map(m => m.id === memberId ? updated : m));
    } catch (err: any) {
      const message = err.response?.data?.message || 'Erro ao alterar cargo';
      setError(typeof message === 'string' ? message : message[0]);
    }
  };

  const handleRemoveMember = (member: any) => {
    setMemberToRemove(member);
    setShowRemoveDialog(true);
  };

  const confirmRemoveMember = async () => {
    if (!memberToRemove) return;
    setError('');
    try {
      await membersService.removeMember(workspace.id, memberToRemove.id);
      setMembers(members.filter(m => m.id !== memberToRemove.id));
      setShowRemoveDialog(false);
      setMemberToRemove(null);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Erro ao remover membro';
      setError(typeof message === 'string' ? message : message[0]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="members-overlay" onClick={onClose}>
      <div className="members-panel" onClick={(e) => e.stopPropagation()}>
        <div className="members-header">
          <h2>👥 Membros — {workspace.name}</h2>
          <button className="btn-close-panel" onClick={onClose}>✕</button>
        </div>

        {error && (
          <div className="members-error">{error}</div>
        )}

        {loading ? (
          <div className="members-loading">Carregando...</div>
        ) : (
          <div className="members-list">
            {members.map((member) => {
              const roleInfo = ROLE_LABELS[member.role] || ROLE_LABELS.viewer;
              const isOwner = member.role === 'owner';
              const isSelf = member.user_id === currentUserId;

              return (
                <div key={member.id} className="member-card">
                  <div className="member-avatar">
                    {member.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className="member-info">
                    <div className="member-name">
                      {member.name}
                      {isSelf && <span className="member-you">(você)</span>}
                    </div>
                    <div className="member-email">{member.email}</div>
                  </div>
                  <div className="member-role">
                    {canManage && !isOwner && !isSelf ? (
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                        className="role-select"
                        style={{ borderColor: roleInfo.color }}
                      >
                        {ASSIGNABLE_ROLES.map(r => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r].emoji} {ROLE_LABELS[r].label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className="role-badge"
                        style={{ borderColor: roleInfo.color, color: roleInfo.color }}
                      >
                        {roleInfo.emoji} {roleInfo.label}
                      </span>
                    )}
                  </div>
                  {canManage && !isOwner && !isSelf && (
                    <button
                      className="btn-remove-member"
                      onClick={() => handleRemoveMember(member)}
                      title="Remover membro"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {canManage && (
          <div className="members-footer">
            <div className="add-member-row">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="role-select-add"
              >
                {ASSIGNABLE_ROLES.map(r => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r].emoji} {ROLE_LABELS[r].label}
                  </option>
                ))}
              </select>
              <button
                className="btn-add-member"
                onClick={() => setShowAddDialog(true)}
              >
                + Adicionar Membro
              </button>
            </div>
          </div>
        )}

        <InputDialog
          isOpen={showAddDialog}
          title="Email do usuário:"
          placeholder="usuario@exemplo.com"
          onConfirm={handleAddMember}
          onCancel={() => setShowAddDialog(false)}
        />

        <ConfirmDialog
          isOpen={showRemoveDialog}
          title="Remover membro"
          message={`Tem certeza que deseja remover ${memberToRemove?.name} do workspace?`}
          onConfirm={confirmRemoveMember}
          onCancel={() => setShowRemoveDialog(false)}
        />
      </div>
    </div>
  );
}

export default MembersPanel;
