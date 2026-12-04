import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw, Upload, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const WebcamCapture = ({ onCapture, maxImages = 5 }) => {
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [capturedImages, setCapturedImages] = useState([]);

  const videoConstraints = { width: 720, height: 480, facingMode: 'user' };

  const capture = useCallback(() => {
    if (webcamRef.current && capturedImages.length < maxImages) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        const newImages = [...capturedImages, imageSrc];
        setCapturedImages(newImages);
        onCapture(newImages);
      }
    }
  }, [webcamRef, capturedImages, maxImages, onCapture]);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const remaining = maxImages - capturedImages.length;
    const selected = files.slice(0, remaining);

    selected.forEach((file) => {
      if (!file.type.match('image.*')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        setCapturedImages((prev) => {
          if (prev.length >= maxImages) return prev;
          const updated = [...prev, ev.target.result];
          onCapture(updated);
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index) => {
    const updated = capturedImages.filter((_, i) => i !== index);
    setCapturedImages(updated);
    onCapture(updated);
  };

  const resetCapture = () => {
    setCapturedImages([]);
    onCapture([]);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Camera className="h-4 w-4 text-primary" />
              Biometric Face Enrollment
            </CardTitle>
            <CardDescription className="mt-1">
              Capture via webcam or upload up to {maxImages} clear face photos.
            </CardDescription>
          </div>
          <Badge variant={capturedImages.length > 0 ? 'success' : 'outline'}>
            {capturedImages.length}/{maxImages} Captured
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Tabs defaultValue="webcam">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="webcam">Webcam Feed</TabsTrigger>
            <TabsTrigger value="upload">Upload Photos</TabsTrigger>
          </TabsList>

          <TabsContent value="webcam" className="mt-3">
            <div className="relative overflow-hidden rounded-lg border bg-black">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={videoConstraints}
                className="w-full aspect-video object-cover"
              />
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                <Button
                  type="button"
                  onClick={capture}
                  disabled={capturedImages.length >= maxImages}
                  className="rounded-full shadow-lg"
                >
                  <Camera className="h-4 w-4" />
                  Capture Frame
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="upload" className="mt-3">
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center">
              <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">Select frontal face images from disk</p>
              <p className="mt-1 mb-4 text-xs text-muted-foreground">
                Up to {maxImages - capturedImages.length} more image(s) allowed
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                disabled={capturedImages.length >= maxImages}
                onClick={() => fileInputRef.current?.click()}
              >
                Choose Images
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {capturedImages.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Enrolled Samples</span>
              <Button type="button" variant="ghost" size="sm" onClick={resetCapture} className="h-7 px-2 text-xs">
                <RefreshCw className="mr-1 h-3 w-3" />
                Reset
              </Button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {capturedImages.map((img, index) => (
                <div key={index} className="group relative aspect-square overflow-hidden rounded-md border">
                  <img src={img} alt={`sample-${index}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute right-1 top-1 hidden rounded-full bg-black/75 p-0.5 text-white group-hover:block"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WebcamCapture;
