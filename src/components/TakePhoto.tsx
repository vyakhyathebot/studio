
'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, ArrowLeft, Loader2 } from 'lucide-react';

interface TakePhotoProps {
  onPhotoTaken: (imageSrc: string) => void;
  onBack: () => void;
}

const TakePhoto: React.FC<TakePhotoProps> = ({ onPhotoTaken, onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      setIsCapturing(true);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        onPhotoTaken(dataUrl);
      }
      setTimeout(() => setIsCapturing(false), 1000);
    }
  };
  
  return (
    <div className="w-full max-w-5xl mx-auto p-4 flex flex-col items-center">
      <div className="w-full flex justify-start mb-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Search
        </Button>
      </div>

      <Card className="w-full">
        <CardContent className="p-6">
          <div className="relative w-full aspect-video bg-black rounded-md overflow-hidden flex items-center justify-center">
            {hasCameraPermission === null && (
              <div className="text-white flex items-center">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Requesting camera access...
              </div>
            )}
            
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            
            {hasCameraPermission === false && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <Alert variant="destructive" className="w-auto">
                    <AlertTitle>Camera Access Denied</AlertTitle>
                    <AlertDescription>
                      Please allow camera access to use this feature.
                    </AlertDescription>
                  </Alert>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button
            size="lg"
            onClick={handleTakePhoto}
            disabled={!hasCameraPermission || isCapturing}
            className="rounded-full h-20 w-20"
          >
            {isCapturing ? (
              <Loader2 className="h-8 w-8 animate-spin" />
            ) : (
              <Camera className="h-8 w-8" />
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

// Add Card, CardContent and CardFooter to the component to make it look better
const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={`bg-card text-card-foreground shadow-sm rounded-lg border ${className}`} {...props} />
);

const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={`p-6 ${className}`} {...props} />
);

const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={`flex items-center p-6 pt-0 ${className}`} {...props} />
);


export default TakePhoto;
