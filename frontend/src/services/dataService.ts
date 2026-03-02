import api from './api';

export const workspaceService = {
  async getAll() {
    const response = await api.get('/workspaces');
    return response.data;
  },

  async getOne(id: string) {
    const response = await api.get(`/workspaces/${id}`);
    return response.data;
  },

  async create(name: string) {
    const response = await api.post('/workspaces', { name });
    return response.data;
  },

  async delete(id: string) {
    await api.delete(`/workspaces/${id}`);
  },
};

export const notesService = {
  async getByWorkspace(workspaceId: string) {
    const response = await api.get(`/notes?workspace_id=${workspaceId}`);
    return response.data;
  },

  async getOne(id: string) {
    const response = await api.get(`/notes/${id}`);
    return response.data;
  },

  async create(data: { title: string; content?: string; type?: string; workspace_id: string }) {
    const response = await api.post('/notes', data);
    return response.data;
  },

  async update(id: string, data: { title?: string; content?: string }) {
    const response = await api.patch(`/notes/${id}`, data);
    return response.data;
  },

  async delete(id: string) {
    await api.delete(`/notes/${id}`);
  },
};

export const filesService = {
  async upload(noteId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/files/upload?note_id=${noteId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async getByNote(noteId: string) {
    const response = await api.get(`/files?note_id=${noteId}`);
    return response.data;
  },

  async download(id: string) {
    const response = await api.get(`/files/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  async delete(id: string) {
    await api.delete(`/files/${id}`);
  },
};

export const aiService = {
  async generateSummary(noteId: string) {
    const response = await api.post(`/ai/summarize/${noteId}`);
    return response.data;
  },

  async getSummaries(noteId: string) {
    const response = await api.get(`/ai/summaries?note_id=${noteId}`);
    return response.data;
  },
};

export const membersService = {
  async getMembers(workspaceId: string) {
    const response = await api.get(`/workspaces/${workspaceId}/members`);
    return response.data;
  },

  async addMember(workspaceId: string, email: string, role: string = 'viewer') {
    const response = await api.post(`/workspaces/${workspaceId}/members`, { email, role });
    return response.data;
  },

  async updateRole(workspaceId: string, memberId: string, role: string) {
    const response = await api.patch(`/workspaces/${workspaceId}/members/${memberId}`, { role });
    return response.data;
  },

  async removeMember(workspaceId: string, memberId: string) {
    await api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
  },
};
