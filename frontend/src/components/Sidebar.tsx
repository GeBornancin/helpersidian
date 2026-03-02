import React from 'react';

interface SidebarProps {
  user: any;
  workspaces: any[];
  selectedWorkspace: any;
  notes: any[];
  selectedNote: any;
  onSelectWorkspace: (workspace: any) => void;
  onSelectNote: (noteId: string) => void;
  onCreateWorkspace: () => void;
  onCreateNote: () => void;
  onLogout: () => void;
  onManageMembers?: () => void;
  onDeleteWorkspace?: (workspace: any) => void;
  onDeleteNote?: (noteId: string) => void;
}

const ROLE_EMOJI: Record<string, string> = {
  owner: '👑',
  admin: '🛡️',
  editor: '✏️',
  viewer: '👁️',
};

function Sidebar({
  user,
  workspaces,
  selectedWorkspace,
  notes,
  selectedNote,
  onSelectWorkspace,
  onSelectNote,
  onCreateWorkspace,
  onCreateNote,
  onLogout,
  onManageMembers,
  onDeleteWorkspace,
  onDeleteNote,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>BrainVault</h1>
        <div className="user-info">
          {user?.name} | <a onClick={onLogout} style={{ cursor: 'pointer' }}>Sair</a>
        </div>
      </div>

      <div className="sidebar-content">
        <div className="section">
          <div className="section-title">Workspaces</div>
          {workspaces.map((workspace) => (
            <div
              key={workspace.id}
              className={`workspace-item ${selectedWorkspace?.id === workspace.id ? 'active' : ''}`}
              onClick={() => onSelectWorkspace(workspace)}
            >
              <span className="workspace-name">{workspace.name}</span>
              <span className="workspace-item-actions">
                {workspace.myRole && workspace.myRole !== 'owner' && (
                  <span className="workspace-role-badge" title={workspace.myRole}>
                    {ROLE_EMOJI[workspace.myRole] || ''}
                  </span>
                )}
                {onDeleteWorkspace && (workspace.myRole === 'owner' || workspace.myRole === 'admin') && (
                  <button
                    className="btn-delete-item"
                    title="Excluir workspace"
                    onClick={(e) => { e.stopPropagation(); onDeleteWorkspace(workspace); }}
                  >
                    🗑️
                  </button>
                )}
              </span>
            </div>
          ))}
          <button className="btn-new" onClick={onCreateWorkspace}>
            + Novo Workspace
          </button>
        </div>

        {selectedWorkspace && (
          <>
            <div className="section">
              <div className="section-title-row">
                <span className="section-title">Notas</span>
                {onManageMembers && (
                  <button
                    className="btn-members"
                    onClick={onManageMembers}
                    title="Gerenciar membros"
                  >
                    👥
                  </button>
                )}
              </div>
              {notes.map((note) => (
                <div
                  key={note.id}
                  className={`note-item ${selectedNote?.id === note.id ? 'active' : ''}`}
                  onClick={() => onSelectNote(note.id)}
                >
                  <span className="note-info">
                    <span className="note-type-indicator">
                      {note.type === 'diagram' ? '🔀' : '📝'}
                    </span>
                    {note.title}
                  </span>
                  {onDeleteNote && (
                    <button
                      className="btn-delete-item"
                      title="Excluir nota"
                      onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))}
              <button className="btn-new" onClick={onCreateNote}>
                + Nova Nota
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
