import React, { useState } from 'react';
import { Sparkles, AlertCircle, Loader2, Download, ImageIcon } from 'lucide-react';
import { generateSketch } from '@/services/aiService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

const presetPrompts = [
  'Male in his late 30s, sharp jawline, short cropped dark hair, thin scar across left eyebrow, intense gaze',
  'Female in her 20s, high cheekbones, dark wavy hair tied back, small mole under right eye',
  'Male in his 50s, graying beard, square glasses, weathered skin, wearing a dark collared jacket',
];

const GenerateSketch = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedImage, setGeneratedImage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError('Please enter a physical description.');
      return;
    }

    setLoading(true);
    setError('');
    setGeneratedImage(null);

    try {
      const data = await generateSketch(prompt);
      setGeneratedImage(data.image);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to generate sketch. Ensure STABILITY_API_KEY is configured on the server.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
          <Sparkles className="h-6 w-6 text-primary" />
          Forensic Sketch Generator
        </h1>
        <p className="text-sm text-muted-foreground">
          Synthesize witness-described composite portraits using generative AI.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Witness Description</CardTitle>
            <CardDescription>
              Provide detailed facial features, age range, hair, scars, and attire.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sketch-prompt">Composite Prompt</Label>
                <Textarea
                  id="sketch-prompt"
                  rows={5}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder='e.g., "Man in his 40s, thick beard, diagonal scar over left eye, wearing a dark beanie"'
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Quick Templates</p>
                <div className="flex flex-wrap gap-2">
                  {presetPrompts.map((preset, i) => (
                    <Button
                      key={i}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-auto whitespace-normal py-1.5 text-left text-xs"
                      onClick={() => setPrompt(preset)}
                    >
                      Template {i + 1}
                    </Button>
                  ))}
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Composite Sketch...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Forensic Sketch
                  </>
                )}
              </Button>
            </form>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Rendered Composite</CardTitle>
              <CardDescription>1024×1024 forensic graphite render</CardDescription>
            </div>
            {generatedImage && (
              <Button asChild variant="outline" size="sm">
                <a href={generatedImage} download="forensic-sketch.png">
                  <Download className="h-4 w-4" />
                  Download
                </a>
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex flex-1 items-center justify-center">
            {loading ? (
              <div className="flex h-80 flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Rendering composite image...</p>
              </div>
            ) : generatedImage ? (
              <img
                src={generatedImage}
                alt="Generated forensic sketch"
                className="max-h-[420px] w-full rounded-lg border object-contain"
              />
            ) : (
              <div className="flex h-80 flex-col items-center justify-center text-center">
                <ImageIcon className="mb-3 h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  Generated composite portrait will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GenerateSketch;
