import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import SimpleMDE from 'react-simplemde-editor';
import 'easymde/dist/easymde.min.css';
import ReactMarkdown from 'react-markdown';
import { notesService, filesService, aiService } from '../services/dataService';
import FilePanel from './FilePanel';
import ConfirmDialog from './ConfirmDialog';
import DiagramEditor from './DiagramEditor';

const DIAGRAM_SEPARATOR = '<!--DIAGRAM-->';

function splitContent(raw: string): { markdown: string; diagram: string } {
  if (!raw) return { markdown: '', diagram: '' };
  const idx = raw.indexOf(DIAGRAM_SEPARATOR);
  if (idx === -1) return { markdown: raw, diagram: '' };
  return {
    markdown: raw.substring(0, idx),
    diagram: raw.substring(idx + DIAGRAM_SEPARATOR.length),
  };
}

function mergeContent(markdown: string, diagram: string): string {
  if (!diagram) return markdown;
  return markdown + DIAGRAM_SEPARATOR + diagram;
}

interface NoteEditorProps {
  note: any;
  onUpdate: (note: any) => void;
  notes?: any[];
  onSelectNote?: (noteId: string) => void;
}

function NoteEditor({ note, onUpdate, notes = [], onSelectNote }: NoteEditorProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState('');
  const [diagramData, setDiagramData] = useState('');
  const [showDiagram, setShowDiagram] = useState(false);
  const [diagramHeight, setDiagramHeight] = useState(500);
  const diagramResizing = useRef(false);
  const diagramStartY = useRef(0);
  const diagramStartH = useRef(0);
  const [files, setFiles] = useState<any[]>([]);
  const [summaries, setSummaries] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const editorRef = useRef<any>(null);

  const getCodemirrorInstance = useCallback((instance: any) => {
    editorRef.current = instance;
  }, []);

  // Diagram resize handlers
  const onResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    diagramResizing.current = true;
    diagramStartY.current = e.clientY;
    diagramStartH.current = diagramHeight;

    const onMouseMove = (ev: MouseEvent) => {
      if (!diagramResizing.current) return;
      const delta = ev.clientY - diagramStartY.current;
      setDiagramHeight(Math.max(250, diagramStartH.current + delta));
    };
    const onMouseUp = () => {
      diagramResizing.current = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [diagramHeight]);

  useEffect(() => {
    setTitle(note.title);
    const { markdown, diagram } = splitContent(note.content);
    setContent(markdown);
    setDiagramData(diagram);
    setShowDiagram(!!diagram);
    loadFiles();
    loadSummaries();
  }, [note.id]);

  // Carregar blob URLs para imagens quando arquivos mudam
  useEffect(() => {
    const imageFiles = files.filter(f => f.mimetype?.startsWith('image/'));
    const loadImageUrls = async () => {
      const urls: Record<string, string> = {};
      for (const file of imageFiles) {
        try {
          const blob = await filesService.download(file.id);
          urls[file.id] = URL.createObjectURL(blob);
        } catch (error) {
          console.error(`Erro ao carregar imagem ${file.filename}:`, error);
        }
      }
      setFileUrls(prev => {
        // Revogar URLs anteriores
        Object.values(prev).forEach(url => URL.revokeObjectURL(url));
        return urls;
      });
    };
    if (imageFiles.length > 0) {
      loadImageUrls();
    } else {
      setFileUrls(prev => {
        Object.values(prev).forEach(url => URL.revokeObjectURL(url));
        return {};
      });
    }
    return () => {
      // Cleanup ao desmontar
    };
  }, [files]);

  const loadFiles = async () => {
    try {
      const data = await filesService.getByNote(note.id);
      setFiles(data);
    } catch (error) {
      console.error('Erro ao carregar arquivos:', error);
    }
  };

  const loadSummaries = async () => {
    try {
      const data = await aiService.getSummaries(note.id);
      setSummaries(data);
    } catch (error) {
      console.error('Erro ao carregar resumos:', error);
    }
  };

  const handleSave = useCallback(async () => {
    if (isSaving) return;
    
    setIsSaving(true);
    try {
      const merged = mergeContent(content, diagramData);
      const updated = await notesService.update(note.id, { title, content: merged });
      onUpdate(updated);
    } catch (error) {
      console.error('Erro ao salvar:', error);
    } finally {
      setIsSaving(false);
    }
  }, [note.id, title, content, diagramData, isSaving, onUpdate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const merged = mergeContent(content, diagramData);
      if (title !== note.title || merged !== note.content) {
        handleSave();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [title, content, diagramData, note.title, note.content, handleSave]);

  const handleFileUpload = async (file: File) => {
    try {
      await filesService.upload(note.id, file);
      loadFiles();
    } catch (error) {
      alert('Erro ao fazer upload');
    }
  };

  const handleFileDelete = (fileId: string) => {
    setFileToDelete(fileId);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (fileToDelete) {
      try {
        await filesService.delete(fileToDelete);
        loadFiles();
      } catch (error) {
        alert('Erro ao deletar arquivo');
      } finally {
        setShowDeleteDialog(false);
        setFileToDelete(null);
      }
    }
  };

  const editorOptions = useMemo(() => ({
    spellChecker: false,
    toolbar: ['bold', 'italic', 'heading', '|', 'quote', 'unordered-list', 'ordered-list', '|', 'link'] as const,
    status: false,
    minHeight: '500px',
  }), []);

  const handleContentChange = useCallback((value: string) => {
    setContent(value);
  }, []);

  const isImageFile = (file: any) => {
    return file.mimetype?.startsWith('image/');
  };

  // Inserir referência de arquivo no editor markdown
  const handleInsertFile = useCallback((file: any) => {
    const isImage = file.mimetype?.startsWith('image/');
    const tag = isImage
      ? `\n![${file.filename}](file:${file.id})\n`
      : `\n[📄 ${file.filename}](file:${file.id})\n`;

    if (editorRef.current) {
      const cm = editorRef.current;
      const cursor = cm.getCursor();
      cm.replaceRange(tag, cursor);
      cm.focus();
    } else {
      // Fallback: append ao conteúdo
      setContent((prev: string) => prev + tag);
    }
  }, []);

  // Componentes customizados para ReactMarkdown renderizar imagens inline
  const markdownComponents = useMemo(() => ({
    img: ({ src, alt, ...props }: any) => {
      // Interceptar imagens com src "file:ID"
      if (src?.startsWith('file:')) {
        const fileId = src.replace('file:', '');
        const blobUrl = fileUrls[fileId];
        if (blobUrl) {
          return (
            <span className="inline-image-wrapper">
              <img src={blobUrl} alt={alt || ''} className="inline-image" />
              {alt && <span className="inline-image-caption">{alt}</span>}
            </span>
          );
        }
        return (
          <span className="inline-image-loading">🖼️ Carregando {alt}...</span>
        );
      }
      return <img src={src} alt={alt} {...props} />;
    },
    a: ({ href, children, ...props }: any) => {
      // Interceptar links com href "file:ID" (arquivos não-imagem)
      if (href?.startsWith('file:')) {
        const fileId = href.replace('file:', '');
        const file = files.find(f => f.id === fileId);
        return (
          <span className="inline-file-link">
            📄 {file?.filename || children}
          </span>
        );
      }
      return <a href={href} {...props}>{children}</a>;
    },
  }), [fileUrls, files]);

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      await aiService.generateSummary(note.id);
      loadSummaries();
      alert('Resumo gerado com sucesso!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Erro ao gerar resumo');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  return (
    <>
      <div className="editor-header">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título da nota..."
        />
      </div>

      <div className="editor-container">
        <div className="editor-main">
          <div className="editor-toolbar-custom">
            <button
              className={`btn-preview-toggle ${showPreview ? 'active' : ''}`}
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? '✏️ Editar' : '👁️ Preview'}
            </button>
            <button
              className={`btn-preview-toggle ${showDiagram ? 'active' : ''}`}
              onClick={() => {
                if (!showDiagram && !diagramData) {
                  setDiagramData(JSON.stringify({ nodes: [], edges: [] }));
                }
                setShowDiagram(!showDiagram);
              }}
            >
              {showDiagram ? '🔀 Ocultar Diagrama' : '🔀 Adicionar Diagrama'}
            </button>
          </div>

          {showPreview ? (
            <div className="markdown-preview">
              <ReactMarkdown components={markdownComponents}>
                {content || '*Nenhum conteúdo ainda...*'}
              </ReactMarkdown>

              {/* Diagrama embutido no corpo (preview - somente visualização) */}
              {showDiagram && (
                <div className="inline-diagram-section inline-diagram-readonly">
                  <div className="inline-diagram-header">
                    <span>🔀 Diagrama</span>
                    <span className="diagram-readonly-badge">👁️ Visualização</span>
                  </div>
                  <div className="inline-diagram-canvas">
                    <DiagramEditor
                      note={{
                        ...note,
                        id: `inline-${note.id}`,
                        type: 'diagram',
                        content: diagramData || JSON.stringify({ nodes: [], edges: [] }),
                        title: note.title,
                      }}
                      onUpdate={() => {}}
                      notes={notes}
                      onSelectNote={onSelectNote}
                      inline
                      readOnly
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <SimpleMDE
                value={content}
                onChange={handleContentChange}
                options={editorOptions}
                getCodemirrorInstance={getCodemirrorInstance}
              />

              {/* Diagrama embutido no corpo (edição) */}
              {showDiagram && (
                <div className="inline-diagram-section">
                  <div className="inline-diagram-header">
                    <span>🔀 Diagrama</span>
                    <button
                      className="btn-remove-diagram"
                      onClick={() => {
                        setDiagramData('');
                        setShowDiagram(false);
                      }}
                      title="Remover diagrama"
                    >
                      ✕ Remover
                    </button>
                  </div>
                  <div className="inline-diagram-canvas" style={{ height: diagramHeight }}>
                    <DiagramEditor
                      note={{
                        ...note,
                        id: `inline-${note.id}`,
                        type: 'diagram',
                        content: diagramData || JSON.stringify({ nodes: [], edges: [] }),
                        title: note.title,
                      }}
                      onUpdate={(updatedInlineNote: any) => {
                        setDiagramData(updatedInlineNote.content);
                      }}
                      notes={notes}
                      onSelectNote={onSelectNote}
                      inline
                    />
                  </div>
                  <div className="inline-diagram-resize-handle" onMouseDown={onResizeMouseDown}>
                    <span className="resize-grip">⋮⋮⋮</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <FilePanel
          files={files}
          summaries={summaries}
          isGeneratingSummary={isGeneratingSummary}
          onFileUpload={handleFileUpload}
          onFileDelete={handleFileDelete}
          onGenerateSummary={handleGenerateSummary}
          onInsertFile={handleInsertFile}
        />
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Deletar arquivo"
        message="Tem certeza que deseja deletar este arquivo? Esta ação não pode ser desfeita."
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </>
  );
}

export default NoteEditor;
