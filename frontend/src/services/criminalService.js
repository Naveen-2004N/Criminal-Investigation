import api from './api.js';

export const registerCriminal = async (criminalData) => {
  const { data } = await api.post('/criminals', criminalData);
  return data;
};

export const getCriminals = async (search = '', status = '', riskLevel = '') => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status && status !== 'ALL') params.set('status', status);
  if (riskLevel && riskLevel !== 'ALL') params.set('riskLevel', riskLevel);
  const query = params.toString();
  const { data } = await api.get(`/criminals${query ? `?${query}` : ''}`);
  return data;
};

export const getDashboardStats = async () => {
  const { data } = await api.get('/criminals/stats');
  return data;
};

export const getCriminalById = async (id) => {
  const { data } = await api.get(`/criminals/${id}`);
  return data;
};

export const updateCriminal = async (id, updates) => {
  const { data } = await api.put(`/criminals/${id}`, updates);
  return data;
};

export const deleteCriminal = async (id) => {
  const { data } = await api.delete(`/criminals/${id}`);
  return data;
};

export const getLabeledFaceDescriptors = async () => {
  const { data } = await api.get('/criminals/descriptors');
  return data;
};

export const getRecentDetections = async () => {
  const { data } = await api.get('/detections');
  return data;
};

export const detectCriminals = async (base64Image) => {
  const { data } = await api.post('/detect', { image: base64Image });
  return data;
};
