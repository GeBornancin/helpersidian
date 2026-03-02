import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { workspaceService, notesService } from '../services/dataService';
import Sidebar from '../components/Sidebar';
import NoteEditor from '../components/NoteEditor';
import DiagramEditor from '../components/DiagramEditor';
import InputDialog from '../components/InputDialog';
import NoteTypeDialog from '../components/NoteTypeDialog';
import MembersPanel from '../components/MembersPanel';
import ConfirmDialog from '../components/ConfirmDialog';

function Dashboard() {
  const navigate = useNavigate();
  const [user] = useState(authService.getCurrentUser());
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<any>(null);
  const [notes, setNotes] = useState<any[]>([]);
  const [selectedNote, setSelectedNote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showWorkspaceDialog, setShowWorkspaceDialog] = useState(false);
  const [showNoteTypeDialog, setShowNoteTypeDialog] = useState(false);
  const [showNoteDialog, setShowNoteDialog] = useState(false);
  const [pendingNoteType, setPendingNoteType] = useState<'text' | 'diagram'>('text');
  const [showMembersPanel, setShowMembersPanel] = useState(false);
  const [showDeleteWorkspaceDialog, setShowDeleteWorkspaceDialog] = useState(false);
  const [workspaceToDelete, setWorkspaceToDelete] = useState<any>(null);
  const [showDeleteNoteDialog, setShowDeleteNoteDialog] = useState(false);
  const [noteIdToDelete, setNoteIdToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadWorkspaces();
  }, []);

  useEffect(() => {
    if (selectedWorkspace) {
      loadNotes(selectedWorkspace.id);
    }
  }, [selectedWorkspace]);

  const loadWorkspaces = async () => {
    try {
      const data = await workspaceService.getAll();
      setWorkspaces(data);
      if (data.length > 0) {
        setSelectedWorkspace(data[0]);
      }
    } catch (error) {
      console.error('Erro ao carregar workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadNotes = async (workspaceId: string) => {
    try {
      const data = await notesService.getByWorkspace(workspaceId);
      setNotes(data);
    } catch (error) {
      console.error('Erro ao carregar notas:', error);
    }
  };

  const handleCreateWorkspace = () => {
    setShowWorkspaceDialog(true);
  };

  const handleConfirmWorkspace = async (name: string) => {
    try {
      const newWorkspace = await workspaceService.create(name);
      setWorkspaces([...workspaces, newWorkspace]);
      setSelectedWorkspace(newWorkspace);
      setShowWorkspaceDialog(false);
    } catch (error) {
      alert('Erro ao criar workspace');
    }
  };

  const handleCreateNote = () => {
    if (!selectedWorkspace) {
      alert('Selecione um workspace primeiro');
      return;
    }
    setShowNoteTypeDialog(true);
  };

  const handleSelectNoteType = (type: 'text' | 'diagram') => {
    setPendingNoteType(type);
    setShowNoteTypeDialog(false);
    setShowNoteDialog(true);
  };

  const handleConfirmNote = async (title: string) => {
    try {
      const initialContent = pendingNoteType === 'diagram'
        ? JSON.stringify({ nodes: [], edges: [] })
        : '';
      const newNote = await notesService.create({
        title,
        content: initialContent,
        type: pendingNoteType,
        workspace_id: selectedWorkspace.id,
      });
      setNotes([newNote, ...notes]);
      setSelectedNote(newNote);
      setShowNoteDialog(false);
    } catch (error) {
      alert('Erro ao criar nota');
    }
  };

  const handleSelectNote = async (noteId: string) => {
    try {
      const note = await notesService.getOne(noteId);
      setSelectedNote(note);
    } catch (error) {
      console.error('Erro ao carregar nota:', error);
    }
  };

  const handleUpdateNote = (updatedNote: any) => {
    setNotes(notes.map(n => n.id === updatedNote.id ? updatedNote : n));
    setSelectedNote(updatedNote);
  };

  // Delete workspace
  const handleDeleteWorkspace = (workspace: any) => {
    setWorkspaceToDelete(workspace);
    setShowDeleteWorkspaceDialog(true);
  };

  const handleConfirmDeleteWorkspace = async () => {
    if (!workspaceToDelete) return;
    try {
      await workspaceService.delete(workspaceToDelete.id);
      const updated = workspaces.filter(w => w.id !== workspaceToDelete.id);
      setWorkspaces(updated);
      if (selectedWorkspace?.id === workspaceToDelete.id) {
        setSelectedWorkspace(updated.length > 0 ? updated[0] : null);
        setSelectedNote(null);
        setNotes([]);
      }
    } catch (error) {
      alert('Erro ao deletar workspace');
    } finally {
      setShowDeleteWorkspaceDialog(false);
      setWorkspaceToDelete(null);
    }
  };

  // Delete note
  const handleDeleteNote = (noteId: string) => {
    setNoteIdToDelete(noteId);
    setShowDeleteNoteDialog(true);
  };

  const handleConfirmDeleteNote = async () => {
    if (!noteIdToDelete) return;
    try {
      await notesService.delete(noteIdToDelete);
      setNotes(notes.filter(n => n.id !== noteIdToDelete));
      if (selectedNote?.id === noteIdToDelete) {
        setSelectedNote(null);
      }
    } catch (error) {
      alert('Erro ao deletar nota');
    } finally {
      setShowDeleteNoteDialog(false);
      setNoteIdToDelete(null);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Carregando...</div>;
  }

  return (
    <div className="App">
      <Sidebar
        user={user}
        workspaces={workspaces}
        selectedWorkspace={selectedWorkspace}
        notes={notes}
        selectedNote={selectedNote}
        onSelectWorkspace={setSelectedWorkspace}
        onSelectNote={handleSelectNote}
        onCreateWorkspace={handleCreateWorkspace}
        onCreateNote={handleCreateNote}
        onLogout={handleLogout}
        onManageMembers={() => setShowMembersPanel(true)}
        onDeleteWorkspace={handleDeleteWorkspace}
        onDeleteNote={handleDeleteNote}
      />
      
      <main className="main-content">
        {selectedNote ? (
          selectedNote.type === 'diagram' ? (
            <DiagramEditor
              note={selectedNote}
              onUpdate={handleUpdateNote}
              notes={notes}
              onSelectNote={handleSelectNote}
            />
          ) : (
            <NoteEditor 
              note={selectedNote} 
              onUpdate={handleUpdateNote}
              notes={notes}
              onSelectNote={handleSelectNote}
            />
          )
        ) : (
          <div className="empty-state">
            <h2>Selecione uma nota ou crie uma nova</h2>
            <p>Use a barra lateral para navegar</p>
          </div>
        )}
      </main>

      <InputDialog
        isOpen={showWorkspaceDialog}
        title="Nome do workspace:"
        placeholder="Digite o nome..."
        onConfirm={handleConfirmWorkspace}
        onCancel={() => setShowWorkspaceDialog(false)}
      />

      <NoteTypeDialog
        isOpen={showNoteTypeDialog}
        onSelect={handleSelectNoteType}
        onCancel={() => setShowNoteTypeDialog(false)}
      />

      <InputDialog
        isOpen={showNoteDialog}
        title={`Título ${pendingNoteType === 'diagram' ? 'do diagrama' : 'da nota'}:`}
        placeholder="Digite o título..."
        onConfirm={handleConfirmNote}
        onCancel={() => setShowNoteDialog(false)}
      />

      {selectedWorkspace && (
        <MembersPanel
          workspace={selectedWorkspace}
          currentUserId={user?.id}
          isOpen={showMembersPanel}
          onClose={() => setShowMembersPanel(false)}
        />
      )}

      <ConfirmDialog
        isOpen={showDeleteWorkspaceDialog}
        title="Excluir workspace"
        message={`Tem certeza que deseja excluir "${workspaceToDelete?.name}"? Todas as notas serão removidas. Esta ação não pode ser desfeita.`}
        onConfirm={handleConfirmDeleteWorkspace}
        onCancel={() => { setShowDeleteWorkspaceDialog(false); setWorkspaceToDelete(null); }}
      />

      <ConfirmDialog
        isOpen={showDeleteNoteDialog}
        title="Excluir nota"
        message="Tem certeza que deseja excluir esta nota? Esta ação não pode ser desfeita."
        onConfirm={handleConfirmDeleteNote}
        onCancel={() => { setShowDeleteNoteDialog(false); setNoteIdToDelete(null); }}
      />
    </div>
  );
}

export default Dashboard;
