import * as faceapi from 'face-api.js';
import { getLabeledFaceDescriptors } from '@/services/criminalService.js';

export const loadModels = async () => {
  const MODEL_URL = '/models';
  try {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ]);
  } catch (error) {
    console.error('Error loading face-api models:', error);
    throw new Error("Failed to load AI models. Ensure 'frontend/public/models' files are present.");
  }
};

export const getFullFaceDescription = async (blob, inputSize = 512) => {
  const scoreThreshold = 0.5;
  const options = new faceapi.TinyFaceDetectorOptions({ inputSize, scoreThreshold });
  const img = await faceapi.fetchImage(blob);
  return faceapi.detectAllFaces(img, options).withFaceLandmarks().withFaceDescriptors();
};

export const createFaceMatcher = async () => {
  const criminalDescriptors = await getLabeledFaceDescriptors();

  if (!criminalDescriptors || criminalDescriptors.length === 0) {
    return null;
  }

  const labeledFaceDescriptors = criminalDescriptors
    .filter((criminal) => Array.isArray(criminal.faceDescriptors) && criminal.faceDescriptors.length > 0)
    .map((criminal) => {
      const descriptors = criminal.faceDescriptors.map((fd) => new Float32Array(fd));
      return new faceapi.LabeledFaceDescriptors(criminal.name, descriptors);
    });

  if (labeledFaceDescriptors.length === 0) {
    return null;
  }

  return new faceapi.FaceMatcher(labeledFaceDescriptors, 0.6);
};
