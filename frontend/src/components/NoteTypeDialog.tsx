import React from 'react';

interface NoteTypeDialogProps {
  isOpen: boolean;
  onSelect: (type: 'text' | 'diagram') => void;
  onCancel: () => void;
}

function NoteTypeDialog({ isOpen, onSelect, onCancel }: NoteTypeDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="dialog-overlay" onClick={onCancel}>
      <div className="note-type-dialog" onClick={(e) => e.stopPropagation()}>
        <h2>Criar nova nota</h2>
        <p>Escolha o tipo de nota que deseja criar:</p>

        <div className="note-type-options">
          <button
            className="note-type-card"
            onClick={() => onSelect('text')}
          >
            <span className="note-type-icon">📝</span>
            <span className="note-type-title">Nota de Texto</span>
            <span className="note-type-desc">
              Escreva em Markdown com formatação rica, imagens e anexos
            </span>
          </button>

          <button
            className="note-type-card"
            onClick={() => onSelect('diagram')}
          >
            <span className="note-type-icon">🔀</span>
            <span className="note-type-title">Diagrama</span>
            <span className="note-type-desc">
              Crie fluxogramas e diagramas com drag &amp; drop visual
            </span>
          </button>
        </div>

        <button className="btn-cancel-type" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export default NoteTypeDialog;
