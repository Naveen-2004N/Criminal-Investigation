import api from './api';

export const registerDeviceToken = async (token) => {
  const { data } = await api.post('/notify/register-device', { token });
  return data;
};

export const notifyDetection = async (criminalName, location, confidence = null, source = 'LIVE_SURVEILLANCE') => {
  const { data } = await api.post('/notify/detection', {
    criminalName,
    location,
    confidence,
    source,
  });
  return data;
};
