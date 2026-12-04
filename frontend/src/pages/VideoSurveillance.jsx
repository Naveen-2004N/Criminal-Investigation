import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Video, Eye, Loader2, Play, Square, AlertCircle } from 'lucide-react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { Link } from 'react-router-dom';
import { loadModels, createFaceMatcher } from '@/utils/faceapi.js';
import { getCriminals } from '@/services/criminalService.js';
import { useAuth } from '@/context/AuthContext.jsx';
import { notifyDetection } from '@/services/notificationService.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

const VideoSurveillance = ({ scheduleNotification }) => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [detections, setDetections] = useState([]);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceMatcher, setFaceMatcher] = useState(null);
  const [error, setError] = useState('');
  const [allCriminals, setAllCriminals] = useState([]);
  const detectionIntervalRef = useRef(null);
  const lastDetectionRef = useRef({});
  const { userInfo } = useAuth();

  const alertSound = useMemo(() => new Audio('/alert.mp3'), []);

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
      } catch {
        setError('Could not load AI models or fetch criminal profiles.');
      }
    };

    initialize();
  }, [userInfo]);

  useEffect(() => {
    if (isActive && faceMatcher) {
      detectionIntervalRef.current = setInterval(async () => {
        if (webcamRef.current && webcamRef.current.video && canvasRef.current) {
          const video = webcamRef.current.video;
          if (video.readyState < 3) return;

          const displaySize = { width: video.videoWidth, height: video.videoHeight };
          faceapi.matchDimensions(canvasRef.current, displaySize);

          const fullDesc = await faceapi
            .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.5 }))
            .withFaceLandmarks()
            .withFaceDescriptors();

          const context = canvasRef.current.getContext('2d');
          context.clearRect(0, 0, displaySize.width, displaySize.height);

          if (fullDesc.length === 0) return;

          const resizedDetections = faceapi.resizeResults(fullDesc, displaySize);
          const matches = resizedDetections.map((d) => faceMatcher.findBestMatch(d.descriptor));

          matches.forEach((bestMatch, i) => {
            const box = resizedDetections[i].detection.box;
            const drawBox = new faceapi.draw.DrawBox(box, {
              label: bestMatch.toString(),
              boxColor: bestMatch.label === 'unknown' ? '#ef4444' : '#22c55e',
            });
            drawBox.draw(canvasRef.current);

            if (bestMatch.label !== 'unknown') {
              const label = bestMatch.label;
              const now = Date.now();
              const cooldown = 10000;

              if (!lastDetectionRef.current[label] || now - lastDetectionRef.current[label] > cooldown) {
                lastDetectionRef.current[label] = now;
                const criminal = allCriminals.find((c) => c.name === label);
                if (criminal) {
                  const confidence = Math.round((1 - bestMatch.distance) * 100);
                  const newDetection = {
                    ...criminal,
                    timestamp: new Date().toLocaleTimeString(),
                    confidence,
                  };
                  setDetections((prev) => [newDetection, ...prev].slice(0, 12));
                  alertSound.play().catch(() => {});
                  notifyDetection(label, 'Live Surveillance', confidence, 'LIVE_SURVEILLANCE').catch(() => {});
                  scheduleNotification?.(label);
                }
              }
            }
          });
        }
      }, 300);
    } else {
      clearInterval(detectionIntervalRef.current);
      if (canvasRef.current) {
        const context = canvasRef.current.getContext('2d');
        context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }

    return () => clearInterval(detectionIntervalRef.current);
  }, [isActive, faceMatcher, allCriminals, alertSound, scheduleNotification]);

  useEffect(() => {
    if (!isActive) lastDetectionRef.current = {};
  }, [isActive]);

  if (!modelsLoaded && !error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-base font-medium">Initializing Surveillance Models...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
            <Video className="h-6 w-6 text-primary" />
            Live Video Surveillance
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time webcam face recognition with automated alert logging.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant={isActive ? 'destructive' : 'secondary'} className="px-3 py-1">
            <span className={`mr-1.5 h-2 w-2 rounded-full ${isActive ? 'animate-pulse bg-red-500' : 'bg-muted-foreground'}`} />
            {isActive ? 'LIVE SCANNING' : 'STANDBY'}
          </Badge>
          <Button
            onClick={() => setIsActive(!isActive)}
            variant={isActive ? 'destructive' : 'default'}
            disabled={!faceMatcher}
          >
            {isActive ? (
              <>
                <Square className="h-4 w-4" />
                Stop Feed
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Start Surveillance
              </>
            )}
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!error && !faceMatcher && (
        <Alert variant="info">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No enrolled biometric face descriptors found in the registry yet. Register at least one subject
            with a face photo to enable live surveillance matching.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Camera Feed Overlay</CardTitle>
            <CardDescription>128-D face descriptor matching every 300ms.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-black">
              <Webcam
                audio={false}
                ref={webcamRef}
                className="absolute inset-0 h-full w-full object-cover"
                videoConstraints={{ width: 1280, height: 720 }}
              />
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-[520px]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Session Detection Log</CardTitle>
            <CardDescription>Identified matches during this monitoring session.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            {detections.length > 0 ? (
              <div className="space-y-3">
                {detections.map((d, i) => {
                  const cid = d.id ?? d._id;
                  return (
                    <Link
                      key={`${cid}-${i}`}
                      to={`/profile/${cid}`}
                      className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-accent"
                    >
                      <img
                        src={d.images?.[0] || 'https://placehold.co/100x100/18181b/e4e4e7?text=NA'}
                        alt={d.name}
                        className="h-12 w-12 rounded-md object-cover border"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-sm text-primary">{d.name}</p>
                        <p className="text-xs text-muted-foreground">Detected at {d.timestamp}</p>
                        <Badge variant="default" className="mt-1 text-[10px]">
                          {d.confidence}% Match
                        </Badge>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Eye className="mb-3 h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  {isActive ? 'Scanning camera stream for known threats...' : 'Start surveillance to monitor stream.'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VideoSurveillance;
