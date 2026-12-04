import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, CheckCircle, BrainCircuit, AlertCircle, Info } from 'lucide-react';
import CriminalForm from '@/components/CriminalForm.jsx';
import WebcamCapture from '@/components/WebcamCapture.jsx';
import { registerCriminal as apiRegisterCriminal } from '@/services/criminalService.js';
import { loadModels, getFullFaceDescription } from '@/utils/faceapi.js';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';

const RegisterCriminal = () => {
  const navigate = useNavigate();
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [capturedImages, setCapturedImages] = useState([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadModels()
      .then(() => setModelsLoaded(true))
      .catch((err) => {
        console.error(err);
        setError(err.message);
      });
  }, []);

  const handleSubmit = async (formData) => {
    if (capturedImages.length < 1) {
      setError('Please capture or upload at least 1 face image.');
      return;
    }

    setIsRegistering(true);
    setError('');

    try {
      const faceDescriptors = [];
      for (const image of capturedImages) {
        const descriptions = await getFullFaceDescription(image);
        if (descriptions.length > 0) {
          faceDescriptors.push(Array.from(descriptions[0].descriptor));
        }
      }

      if (faceDescriptors.length === 0) {
        setError('Could not detect a face in the provided images. Please use a clearer frontal photo.');
        setIsRegistering(false);
        return;
      }

      await apiRegisterCriminal({ ...formData, images: capturedImages, faceDescriptors });
      setIsSuccess(true);

      setTimeout(() => {
        navigate('/criminals');
      }, 1600);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register criminal profile.');
    } finally {
      setIsRegistering(false);
    }
  };

  if (!modelsLoaded && !error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <BrainCircuit className="h-10 w-10 animate-pulse text-primary" />
        <p className="text-base font-medium">Initializing Biometric Neural Models...</p>
        <p className="text-xs text-muted-foreground">Loading face-api.js descriptors for enrollment.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
          <UserPlus className="h-6 w-6 text-primary" />
          Register Criminal Subject
        </h1>
        <p className="text-sm text-muted-foreground">
          Extract 128-dimensional facial descriptors and enroll the subject dossier.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Enrollment Notice</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isSuccess ? (
        <Card className="border-emerald-500/40 bg-emerald-500/5">
          <CardContent className="flex items-center gap-4 p-6">
            <CheckCircle className="h-10 w-10 text-emerald-500 shrink-0" />
            <div>
              <h3 className="text-lg font-semibold">Subject Registered Successfully</h3>
              <p className="text-sm text-muted-foreground">
                Biometric vectors and profile saved to the registry. Redirecting to directory...
              </p>
            </div>
          </CardContent>
        </Card>
      ) : modelsLoaded ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <WebcamCapture onCapture={setCapturedImages} maxImages={5} />
            <Alert variant="info">
              <Info className="h-4 w-4" />
              <AlertTitle>Capture Guidelines</AlertTitle>
              <AlertDescription>
                Ensure the face is well-lit and unobstructed. Capturing 2–5 angles significantly
                improves live surveillance matching accuracy.
              </AlertDescription>
            </Alert>
          </div>

          <CriminalForm onSubmit={handleSubmit} isSubmitting={isRegistering} />
        </div>
      ) : null}
    </div>
  );
};

export default RegisterCriminal;
