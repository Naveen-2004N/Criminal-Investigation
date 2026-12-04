import React, { useState, useEffect } from 'react';
import { ScanFace, AlertCircle, CheckCircle, Loader2, ShieldAlert } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader.jsx';
import CriminalCard from '@/components/CriminalCard.jsx';
import { getCriminals } from '@/services/criminalService.js';
import { loadModels, getFullFaceDescription, createFaceMatcher } from '@/utils/faceapi.js';
import { useAuth } from '@/context/AuthContext.jsx';
import { notifyDetection } from '@/services/notificationService.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

const DetectCriminal = ({ scheduleNotification }) => {
  const [imageBase64, setImageBase64] = useState(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedCriminals, setDetectedCriminals] = useState([]);
  const [hasDetected, setHasDetected] = useState(false);
  const [error, setError] = useState('');
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceMatcher, setFaceMatcher] = useState(null);
  const [allCriminals, setAllCriminals] = useState([]);
  const { userInfo } = useAuth();

  useEffect(() => {
    if (!userInfo) return;

    const initialize = async () => {
      try {
        await loadModels();
        const [matcher, criminalsData] = await Promise.all([
          createFaceMatcher(),
          getCriminals(),
        ]);
        setFaceMatcher(matcher);
        setAllCriminals(criminalsData);
        setModelsLoaded(true);
      } catch (err) {
        setError(err.message || 'Could not load AI recognition models.');
      }
    };

    initialize();
  }, [userInfo]);

  const handleImageSelect = (_, base64) => {
    setImageBase64(base64);
    setHasDetected(false);
    setDetectedCriminals([]);
    setError('');
  };

  const handleImageClear = () => {
    setImageBase64(null);
    setHasDetected(false);
    setDetectedCriminals([]);
    setError('');
  };

  const handleDetect = async () => {
    if (!imageBase64) return;
    if (!faceMatcher) {
      setError('No subjects with enrolled face descriptors exist in the database yet. Register a subject with a photo first.');
      return;
    }

    setIsDetecting(true);
    setHasDetected(false);
    setError('');

    try {
      const fullDesc = await getFullFaceDescription(imageBase64);
      if (fullDesc && fullDesc.length > 0) {
        const matches = fullDesc.map((fd) => ({
          bestMatch: faceMatcher.findBestMatch(fd.descriptor),
          detection: fd.detection,
        }));

        const matchedCriminals = matches
          .filter((m) => m.bestMatch.label !== 'unknown')
          .map((m) => {
            const criminal = allCriminals.find((c) => c.name === m.bestMatch.label);
            if (!criminal) return null;
            return {
              ...criminal,
              confidence: Math.round((1 - m.bestMatch.distance) * 100),
            };
          })
          .filter(Boolean);

        if (matchedCriminals.length > 0) {
          matchedCriminals.forEach((criminal) => {
            notifyDetection(criminal.name, 'Image Upload', criminal.confidence, 'IMAGE_UPLOAD').catch(() => {});
            scheduleNotification?.(criminal.name);
          });
        }

        setDetectedCriminals(matchedCriminals);
      } else {
        setDetectedCriminals([]);
      }
    } catch {
      setError('Detection failed. Please try again with a clearer image.');
    } finally {
      setIsDetecting(false);
      setHasDetected(true);
    }
  };

  if (!modelsLoaded && !error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-base font-medium">Loading Facial Recognition Models...</p>
        <p className="text-xs text-muted-foreground">Synchronizing enrolled biometric face descriptors.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
            <ScanFace className="h-6 w-6 text-primary" />
            Facial Image Recognition
          </h1>
          <p className="text-sm text-muted-foreground">
            Match an uploaded suspect photograph against enrolled biometric profiles.
          </p>
        </div>
        <Badge variant={faceMatcher ? 'success' : 'warning'}>
          {faceMatcher ? 'Matcher Ready' : 'No Biometric Profiles Enrolled'}
        </Badge>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Recognition Notice</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <ImageUploader onImageSelect={handleImageSelect} onImageClear={handleImageClear} />
          {imageBase64 && (
            <Button
              onClick={handleDetect}
              disabled={isDetecting || !modelsLoaded}
              size="lg"
              className="w-full"
            >
              {isDetecting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Scanning Facial Landmarks...
                </>
              ) : (
                <>
                  <ScanFace className="h-4 w-4" />
                  Run Biometric Match
                </>
              )}
            </Button>
          )}
        </div>

        <Card className="min-h-[400px]">
          <CardHeader>
            <CardTitle>Detection Results</CardTitle>
            <CardDescription>Matched profiles and Euclidean confidence scores.</CardDescription>
          </CardHeader>
          <CardContent>
            {isDetecting ? (
              <div className="flex h-64 flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Comparing 128-D face embeddings...</p>
              </div>
            ) : hasDetected ? (
              detectedCriminals.length > 0 ? (
                <div className="space-y-4">
                  <Alert variant="success">
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      {detectedCriminals.length} potential match(es) identified and logged.
                    </AlertDescription>
                  </Alert>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {detectedCriminals.map((match) => (
                      <CriminalCard
                        key={match.id ?? match._id}
                        criminal={match}
                        confidence={match.confidence}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <ShieldAlert className="mb-3 h-10 w-10 text-amber-500" />
                  <h3 className="text-base font-semibold">No Matches Found</h3>
                  <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                    No enrolled suspects matched the faces detected in this image.
                  </p>
                </div>
              )
            ) : (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <ScanFace className="mb-3 h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  Upload a photograph and run biometric match to inspect results.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DetectCriminal;
