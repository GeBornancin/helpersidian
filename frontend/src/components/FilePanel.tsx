import React, { useRef } from 'react';

interface FilePanelProps {
  files: any[];
  summaries: any[];
  isGeneratingSummary: boolean;
  onFileUpload: (file: File) => void;
  onFileDelete: (fileId: string) => void;
  onGenerateSummary: () => void;
  onInsertFile?: (file: any) => void;
}

function FilePanel({
  files,
  summaries,
  isGeneratingSummary,
  onFileUpload,
  onFileDelete,
  onGenerateSummary,
  onInsertFile,
}: FilePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <aside className="right-panel">
      <div className="panel-section">
        <h3>Arquivos</h3>
        
        <div className="upload-area" onClick={handleUploadClick}>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            accept="image/*,.drawio"
          />
          <p>📎 Clique para fazer upload</p>
          <small>Imagens e arquivos .drawio</small>
        </div>

        {files.length === 0 ? (
          <p style={{ color: '#666', fontSize: '0.9rem' }}>Nenhum arquivo</p>
        ) : (
          files.map((file) => (
            <div key={file.id} className="file-item">
              <div className="file-name">{file.filename}</div>
              <div className="file-actions">
                {onInsertFile && (
                  <button
                    className="btn-small btn-insert"
                    onClick={() => onInsertFile(file)}
                    title="Inserir no texto"
                  >
                    📌
                  </button>
                )}
                <button
                  className="btn-small"
                  onClick={() => onFileDelete(file.id)}
                  title="Deletar"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="panel-section">
        <h3>Resumo com IA</h3>
        
        <button
          className="btn-ai"
          onClick={onGenerateSummary}
          disabled={isGeneratingSummary}
        >
          {isGeneratingSummary ? '🤖 Gerando...' : '✨ Gerar Resumo com IA'}
        </button>

        {summaries.length > 0 && (
          <div>
            {summaries.map((summary) => (
              <div key={summary.id} className="summary-text">
                <small style={{ color: '#666', display: 'block', marginBottom: '0.5rem' }}>
                  {new Date(summary.created_at).toLocaleString()}
                </small>
                {summary.summary_text}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

export default FilePanel;
