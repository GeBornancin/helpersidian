import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  Connection,
  Edge,
  Node,
  NodeChange,
  EdgeChange,
  NodeTypes,
  ReactFlowProvider,
  useReactFlow,
  NodeResizer,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { notesService } from '../services/dataService';

interface DiagramEditorProps {
  note: any;
  onUpdate: (note: any) => void;
  notes?: any[];
  onSelectNote?: (noteId: string) => void;
  inline?: boolean;
  readOnly?: boolean;
}

/* ── Custom Nodes ── */

const nodeColors: Record<string, string> = {
  process: '#2563eb',
  decision: '#f59e0b',
  start: '#22c55e',
  end: '#ef4444',
  data: '#8b5cf6',
  actor: '#06b6d4',
  interface_node: '#0891b2',
  component: '#0d9488',
  package_node: '#6366f1',
  uml_note: '#eab308',
  fork_join: '#6b7280',
  state: '#ec4899',
};

function LinkedBadge({ linkedNoteTitle }: { linkedNoteTitle?: string }) {
  if (!linkedNoteTitle) return null;
  return (
    <div className="node-link-badge" title={`Vinculado a: ${linkedNoteTitle}`}>
      🔗 {linkedNoteTitle}
    </div>
  );
}

function ProcessNode({ data, selected }: any) {
  return (
    <div className={`diagram-node process-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#6c8eef" isVisible={selected} minWidth={80} minHeight={40} />
      <Handle type="target" position={Position.Top} />
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function DecisionNode({ data, selected }: any) {
  return (
    <div className={`diagram-node decision-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#fbbf24" isVisible={selected} minWidth={80} minHeight={60} />
      <Handle type="target" position={Position.Top} />
      <div className="decision-diamond">
        <div className="node-label">{data.label}</div>
      </div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Handle type="source" position={Position.Right} id="right" />
      <Handle type="source" position={Position.Left} id="left" />
    </div>
  );
}

function StartNode({ data, selected }: any) {
  return (
    <div className={`diagram-node start-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#4ade80" isVisible={selected} minWidth={60} minHeight={30} />
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function EndNode({ data, selected }: any) {
  return (
    <div className={`diagram-node end-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#f87171" isVisible={selected} minWidth={60} minHeight={30} />
      <Handle type="target" position={Position.Top} />
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
    </div>
  );
}

function DataNode({ data, selected }: any) {
  return (
    <div className={`diagram-node data-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#a78bfa" isVisible={selected} minWidth={80} minHeight={40} />
      <Handle type="target" position={Position.Top} />
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function ActorNode({ data, selected }: any) {
  return (
    <div className={`diagram-node actor-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#06b6d4" isVisible={selected} minWidth={50} minHeight={60} />
      <Handle type="target" position={Position.Top} />
      <div className="actor-figure">
        <div className="actor-head" />
        <div className="actor-body" />
      </div>
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function InterfaceNode({ data, selected }: any) {
  return (
    <div className={`diagram-node interface-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#0891b2" isVisible={selected} minWidth={80} minHeight={40} />
      <Handle type="target" position={Position.Top} />
      <div className="interface-header">«interface»</div>
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function ComponentNode({ data, selected }: any) {
  return (
    <div className={`diagram-node component-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#0d9488" isVisible={selected} minWidth={80} minHeight={40} />
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="left" />
      <div className="component-icon">⚙</div>
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="right" />
    </div>
  );
}

function PackageNode({ data, selected }: any) {
  return (
    <div className={`diagram-node package-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#6366f1" isVisible={selected} minWidth={100} minHeight={60} />
      <Handle type="target" position={Position.Top} />
      <div className="package-tab">{data.label}</div>
      <div className="package-body" />
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

function UmlNoteNode({ data, selected }: any) {
  return (
    <div className={`diagram-node uml-note-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#eab308" isVisible={selected} minWidth={80} minHeight={40} />
      <Handle type="target" position={Position.Left} />
      <div className="uml-note-fold" />
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

function ForkJoinNode({ data, selected }: any) {
  return (
    <div className={`diagram-node fork-join-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#9ca3af" isVisible={selected} minWidth={80} minHeight={10} />
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="left" />
      <div className="fork-join-bar" />
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="right" />
    </div>
  );
}

function StateNode({ data, selected }: any) {
  return (
    <div className={`diagram-node state-node ${selected ? 'selected' : ''} ${data.linkedNoteId ? 'has-link' : ''}`}>
      <NodeResizer color="#ec4899" isVisible={selected} minWidth={80} minHeight={40} />
      <Handle type="target" position={Position.Top} />
      <Handle type="target" position={Position.Left} id="left" />
      <div className="node-label">{data.label}</div>
      <LinkedBadge linkedNoteTitle={data.linkedNoteTitle} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} id="right" />
    </div>
  );
}

const nodeTypes: NodeTypes = {
  process: ProcessNode,
  decision: DecisionNode,
  start: StartNode,
  end: EndNode,
  data: DataNode,
  actor: ActorNode,
  interface_node: InterfaceNode,
  component: ComponentNode,
  package_node: PackageNode,
  uml_note: UmlNoteNode,
  fork_join: ForkJoinNode,
  state: StateNode,
};

const defaultEdgeOptions = {
  animated: true,
  style: { stroke: '#6c8eef', strokeWidth: 2 },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#6c8eef' },
};

/* ── Sidebar Node Palette ── */
const paletteItems = [
  { type: 'start', label: 'Início', icon: '▶️', group: 'Fluxo' },
  { type: 'end', label: 'Fim', icon: '⏹️', group: 'Fluxo' },
  { type: 'process', label: 'Processo', icon: '⬜', group: 'Fluxo' },
  { type: 'decision', label: 'Decisão', icon: '◇', group: 'Fluxo' },
  { type: 'data', label: 'Dados', icon: '▱', group: 'Fluxo' },
  { type: 'fork_join', label: 'Fork / Join', icon: '━', group: 'Fluxo' },
  { type: 'actor', label: 'Ator', icon: '🧑', group: 'UML' },
  { type: 'interface_node', label: 'Interface', icon: '◎', group: 'UML' },
  { type: 'component', label: 'Componente', icon: '⚙️', group: 'UML' },
  { type: 'package_node', label: 'Pacote', icon: '📦', group: 'UML' },
  { type: 'state', label: 'Estado', icon: '⬮', group: 'UML' },
  { type: 'uml_note', label: 'Nota UML', icon: '📋', group: 'UML' },
];

let idCounter = 0;
function generateId() {
  return `node_${Date.now()}_${idCounter++}`;
}

/* ── Main Component ── */
function DiagramEditorInner({ note, onUpdate, notes = [], onSelectNote, inline = false, readOnly = false }: DiagramEditorProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [title, setTitle] = useState(note.title);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [edgeLabel, setEdgeLabel] = useState('');
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [clipboard, setClipboard] = useState<Node | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  // ── Undo / Redo history ──
  const MAX_HISTORY = 50;
  const historyRef = useRef<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const futureRef = useRef<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const isUndoRedoRef = useRef(false);

  // Push current state to history whenever nodes/edges change (except during undo/redo)
  useEffect(() => {
    if (isUndoRedoRef.current) {
      isUndoRedoRef.current = false;
      return;
    }
    // Avoid pushing the very first empty state loaded from note
    if (nodes.length === 0 && edges.length === 0 && historyRef.current.length === 0) return;
    historyRef.current = [
      ...historyRef.current.slice(-MAX_HISTORY),
      { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) },
    ];
    // Any new action clears the redo stack
    futureRef.current = [];
  }, [nodes, edges]);

  const handleUndo = useCallback(() => {
    if (historyRef.current.length <= 1) return;
    const current = historyRef.current.pop()!;
    futureRef.current.push(current);
    const prev = historyRef.current[historyRef.current.length - 1];
    isUndoRedoRef.current = true;
    setNodes(JSON.parse(JSON.stringify(prev.nodes)));
    setEdges(JSON.parse(JSON.stringify(prev.edges)));
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  const handleRedo = useCallback(() => {
    if (futureRef.current.length === 0) return;
    const next = futureRef.current.pop()!;
    historyRef.current.push(next);
    isUndoRedoRef.current = true;
    setNodes(JSON.parse(JSON.stringify(next.nodes)));
    setEdges(JSON.parse(JSON.stringify(next.edges)));
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  // Notes available for linking (exclude the current diagram)
  const linkableNotes = notes.filter((n: any) => n.id !== note.id);

  // Close palette dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as HTMLElement)) {
        setPaletteOpen(false);
      }
    };
    if (paletteOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [paletteOpen]);

  // Load diagram data from note content
  useEffect(() => {
    setTitle(note.title);
    try {
      const data = JSON.parse(note.content || '{}');
      setNodes(data.nodes || []);
      setEdges(data.edges || []);
    } catch {
      setNodes([]);
      setEdges([]);
    }
    setSelectedNode(null);
    setSelectedEdge(null);
  }, [note.id]);

  // Auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      const diagramDataStr = JSON.stringify({ nodes, edges });
      if (inline) {
        // In inline mode, just notify parent with content changes
        if (diagramDataStr !== note.content) {
          onUpdate({ ...note, content: diagramDataStr });
        }
      } else {
        if (title !== note.title || diagramDataStr !== note.content) {
          saveDiagram(title, diagramDataStr);
        }
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [nodes, edges, title]);

  const saveDiagram = async (t: string, content: string) => {
    if (isSaving || inline) return;
    setIsSaving(true);
    try {
      const updated = await notesService.update(note.id, { title: t, content });
      onUpdate(updated);
    } catch (error) {
      console.error('Erro ao salvar diagrama:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((eds) => addEdge({ ...connection, ...defaultEdgeOptions }, eds)),
    []
  );

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
    setEditLabel(node.data.label);
    setSelectedEdge(null);
  }, []);

  const onEdgeClick = useCallback((_: any, edge: Edge) => {
    setSelectedEdge(edge);
    setEdgeLabel(edge.label?.toString() || '');
    setSelectedNode(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  // Update node label
  const handleUpdateLabel = useCallback(() => {
    if (!selectedNode) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedNode.id ? { ...n, data: { ...n.data, label: editLabel } } : n
      )
    );
    setSelectedNode(null);
  }, [selectedNode, editLabel]);

  // Update edge label
  const handleUpdateEdgeLabel = useCallback(() => {
    if (!selectedEdge) return;
    setEdges((eds) =>
      eds.map((e) =>
        e.id === selectedEdge.id ? { ...e, label: edgeLabel || undefined } : e
      )
    );
    setSelectedEdge(null);
  }, [selectedEdge, edgeLabel]);

  // Delete selected node
  const handleDeleteNode = useCallback(() => {
    if (!selectedNode) return;
    setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
    setEdges((eds) =>
      eds.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id)
    );
    setSelectedNode(null);
  }, [selectedNode]);

  // Delete selected edge
  const handleDeleteEdge = useCallback(() => {
    if (!selectedEdge) return;
    setEdges((eds) => eds.filter((e) => e.id !== selectedEdge.id));
    setSelectedEdge(null);
  }, [selectedEdge]);

  // Duplicate selected node
  const handleDuplicateNode = useCallback(() => {
    if (!selectedNode) return;
    const newNode: Node = {
      id: generateId(),
      type: selectedNode.type,
      position: {
        x: selectedNode.position.x + 30,
        y: selectedNode.position.y + 30,
      },
      data: { ...selectedNode.data, linkedNoteId: undefined, linkedNoteTitle: undefined },
    };
    setNodes((nds) => [...nds, newNode]);
  }, [selectedNode]);

  // Copy node to clipboard
  const handleCopy = useCallback(() => {
    if (!selectedNode) return;
    setClipboard(selectedNode);
  }, [selectedNode]);

  // Paste node from clipboard
  const handlePaste = useCallback(() => {
    if (!clipboard) return;
    const newNode: Node = {
      id: generateId(),
      type: clipboard.type,
      position: {
        x: clipboard.position.x + 50,
        y: clipboard.position.y + 50,
      },
      data: { ...clipboard.data, linkedNoteId: undefined, linkedNoteTitle: undefined },
    };
    setNodes((nds) => [...nds, newNode]);
  }, [clipboard]);

  // Select all nodes
  const handleSelectAll = useCallback(() => {
    setNodes((nds) => nds.map((n) => ({ ...n, selected: true })));
    setEdges((eds) => eds.map((e) => ({ ...e, selected: true })));
  }, []);

  // Link node to a note
  const handleLinkNote = useCallback(
    (noteId: string) => {
      if (!selectedNode) return;
      const linkedNote = linkableNotes.find((n: any) => n.id === noteId);
      setNodes((nds) =>
        nds.map((n) =>
          n.id === selectedNode.id
            ? {
                ...n,
                data: {
                  ...n.data,
                  linkedNoteId: noteId,
                  linkedNoteTitle: linkedNote?.title || '',
                },
              }
            : n
        )
      );
      // Update selectedNode locally to reflect change in the panel
      setSelectedNode((prev) =>
        prev
          ? {
              ...prev,
              data: {
                ...prev.data,
                linkedNoteId: noteId,
                linkedNoteTitle: linkedNote?.title || '',
              },
            }
          : prev
      );
    },
    [selectedNode, linkableNotes]
  );

  // Unlink node from note
  const handleUnlinkNote = useCallback(() => {
    if (!selectedNode) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedNode.id
          ? {
              ...n,
              data: { ...n.data, linkedNoteId: undefined, linkedNoteTitle: undefined },
            }
          : n
      )
    );
    setSelectedNode((prev) =>
      prev
        ? {
            ...prev,
            data: { ...prev.data, linkedNoteId: undefined, linkedNoteTitle: undefined },
          }
        : prev
    );
  }, [selectedNode]);

  // Navigate to linked note on double-click
  const onNodeDoubleClick = useCallback(
    (_: any, node: Node) => {
      if (node.data.linkedNoteId && onSelectNote) {
        onSelectNote(node.data.linkedNoteId);
      }
    },
    [onSelectNote]
  );

  // ── Keyboard shortcuts ──
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Delete / Backspace → delete selected node or edge
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (selectedNode) {
          handleDeleteNode();
        } else if (selectedEdge) {
          handleDeleteEdge();
        }
        return;
      }

      // Escape → deselect
      if (e.key === 'Escape') {
        setSelectedNode(null);
        setSelectedEdge(null);
        setNodes((nds) => nds.map((n) => ({ ...n, selected: false })));
        setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
        return;
      }

      // Ctrl/Cmd combinations
      const mod = e.ctrlKey || e.metaKey;

      // Ctrl+D → duplicate selected node
      if (mod && e.key === 'd') {
        e.preventDefault();
        handleDuplicateNode();
        return;
      }

      // Ctrl+C → copy
      if (mod && e.key === 'c') {
        e.preventDefault();
        handleCopy();
        return;
      }

      // Ctrl+V → paste
      if (mod && e.key === 'v') {
        e.preventDefault();
        handlePaste();
        return;
      }

      // Ctrl+A → select all
      if (mod && e.key === 'a') {
        e.preventDefault();
        handleSelectAll();
        return;
      }

      // Ctrl+Z → undo / Ctrl+Shift+Z or Ctrl+Y → redo
      if (mod && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (mod && (e.key === 'Z' || e.key === 'y')) {
        e.preventDefault();
        handleRedo();
        return;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedNode,
    selectedEdge,
    handleDeleteNode,
    handleDeleteEdge,
    handleDuplicateNode,
    handleCopy,
    handlePaste,
    handleSelectAll,
    handleUndo,
    handleRedo,
  ]);

  // Drag from palette
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow-type');
      const label = event.dataTransfer.getData('application/reactflow-label');
      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: generateId(),
        type,
        position,
        data: { label: label || type },
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition]
  );

  const onDragStart = (event: React.DragEvent, type: string, label: string) => {
    event.dataTransfer.setData('application/reactflow-type', type);
    event.dataTransfer.setData('application/reactflow-label', label);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <>
      {!inline && (
        <div className="editor-header">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título do diagrama..."
          />
          <span className="diagram-badge">🔀 Diagrama</span>
        </div>
      )}

      <div className="diagram-container">
        {/* Canvas */}
        <div className="diagram-canvas" ref={reactFlowWrapper}>
          {/* Palette dropdown toggle (hidden in readOnly) */}
          {!readOnly && (
            <div className="palette-dropdown-wrapper" ref={paletteRef}>
              <button
                className={`btn-palette-toggle ${paletteOpen ? 'open' : ''}`}
                onClick={() => setPaletteOpen((v) => !v)}
                title="Componentes"
              >
                🧩 Componentes {paletteOpen ? '▲' : '▼'}
              </button>

              {paletteOpen && (
                <div className="palette-dropdown">
                  <p className="palette-hint">Arraste para o canvas</p>

                  <div className="palette-group-label">Fluxo</div>
                  {paletteItems.filter(i => i.group === 'Fluxo').map((item) => (
                    <div
                      key={item.type}
                      className={`palette-item palette-${item.type}`}
                      draggable
                      onDragStart={(e) => onDragStart(e, item.type, item.label)}
                    >
                      <span className="palette-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                  ))}

                  <div className="palette-group-label">UML</div>
                  {paletteItems.filter(i => i.group === 'UML').map((item) => (
                    <div
                      key={item.type}
                      className={`palette-item palette-${item.type}`}
                      draggable
                      onDragStart={(e) => onDragStart(e, item.type, item.label)}
                    >
                      <span className="palette-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Properties panel (floating, hidden in readOnly) */}
          {!readOnly && (selectedNode || selectedEdge) && (
            <div className="properties-floating-panel">
              {selectedNode && (
                <div className="node-properties">
                  <h4>Propriedades</h4>
                  <label>Texto:</label>
                  <input
                    type="text"
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateLabel()}
                    className="prop-input"
                  />

                  {/* Link to note */}
                  <label>Vincular a nota:</label>
                  <select
                    className="prop-input prop-select"
                    value={selectedNode.data.linkedNoteId || ''}
                    onChange={(e) => {
                      if (e.target.value) {
                        handleLinkNote(e.target.value);
                      } else {
                        handleUnlinkNote();
                      }
                    }}
                  >
                    <option value="">— Nenhuma —</option>
                    {linkableNotes.map((n: any) => (
                      <option key={n.id} value={n.id}>
                        {n.type === 'diagram' ? '🔀' : '📝'} {n.title}
                      </option>
                    ))}
                  </select>

                  {selectedNode.data.linkedNoteId && onSelectNote && (
                    <button
                      className="btn-go-to-note"
                      onClick={() => onSelectNote(selectedNode.data.linkedNoteId)}
                    >
                      ↗️ Abrir nota vinculada
                    </button>
                  )}

                  <div className="prop-actions">
                    <button className="btn-prop-save" onClick={handleUpdateLabel}>
                      ✓ Salvar
                    </button>
                    <button className="btn-prop-delete" onClick={handleDeleteNode}>
                      🗑️ Excluir
                    </button>
                  </div>
                </div>
              )}

              {selectedEdge && (
                <div className="node-properties">
                  <h4>Conexão</h4>
                  <label>Rótulo:</label>
                  <input
                    type="text"
                    value={edgeLabel}
                    onChange={(e) => setEdgeLabel(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateEdgeLabel()}
                    placeholder="Sim / Não..."
                    className="prop-input"
                  />
                  <div className="prop-actions">
                    <button className="btn-prop-save" onClick={handleUpdateEdgeLabel}>
                      ✓ Salvar
                    </button>
                    <button className="btn-prop-delete" onClick={handleDeleteEdge}>
                      🗑️ Excluir
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={readOnly ? undefined : onNodesChange}
            onEdgesChange={readOnly ? undefined : onEdgesChange}
            onConnect={readOnly ? undefined : onConnect}
            onNodeClick={readOnly ? undefined : onNodeClick}
            onNodeDoubleClick={readOnly ? undefined : onNodeDoubleClick}
            onEdgeClick={readOnly ? undefined : onEdgeClick}
            onPaneClick={readOnly ? undefined : onPaneClick}
            onDragOver={readOnly ? undefined : onDragOver}
            onDrop={readOnly ? undefined : onDrop}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            deleteKeyCode={null}
            nodesDraggable={!readOnly}
            nodesConnectable={!readOnly}
            elementsSelectable={!readOnly}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
          >
            <Background color="#333" gap={15} />
            <Controls />
            <MiniMap
              nodeColor={(n) => nodeColors[n.type || 'process'] || '#666'}
              style={{ background: '#1a1a1a' }}
            />
          </ReactFlow>
        </div>
      </div>
    </>
  );
}

/* Wrapper with Provider */
function DiagramEditor(props: DiagramEditorProps) {
  return (
    <ReactFlowProvider>
      <DiagramEditorInner {...props} />
    </ReactFlowProvider>
  );
}

export default DiagramEditor;
