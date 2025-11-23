
'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, ArrowLeft, Loader2, RotateCw } from 'lucide-react';

interface TakePhotoProps {
  onPhotoTaken: (imageSrc: string) => void;
  onBack: () => void;
}

const TakePhoto: React.FC<TakePhotoProps> = ({ onPhotoTaken, onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const { toast } = useToast();

  const cleanupStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  }, [stream]);

  useEffect(() => {
    const getDevices = async () => {
      try {
        const availableDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = availableDevices.filter(device => device.kind === 'videoinput');
        setDevices(videoDevices);
      } catch (error) {
        console.error('Error enumerating devices:', error);
      }
    };
    getDevices();
  }, []);

  useEffect(() => {
    const getCameraPermission = async () => {
      cleanupStream();

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facingMode
        }
      };

      try {
        let newStream: MediaStream;
        if (facingMode === 'environment') {
          try {
            newStream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { exact: 'environment' } }
            });
          } catch (e) {
            console.log('Back camera not found, falling back to default.');
            newStream = await navigator.mediaDevices.getUserMedia({ video: true });
          }
        } else {
          newStream = await navigator.mediaDevices.getUserMedia(constraints);
        }
        
        setStream(newStream);
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = newStream;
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
      cleanupStream();
    };
  }, [toast, facingMode, cleanupStream]);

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

  const handleSwitchCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };
  
  const canSwitchCamera = devices.length > 1;

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
      <div className="relative w-full h-full">
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
        <canvas ref={canvasRef} className="hidden"></canvas>
        
        <div className="absolute top-4 left-4">
          <Button variant="ghost" onClick={onBack} className="text-white hover:bg-white/20 hover:text-white">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </div>

        {hasCameraPermission === null && (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Requesting camera access...
          </div>
        )}

        {hasCameraPermission === false && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 p-4">
              <Alert variant="destructive" className="w-auto">
                <AlertTitle>Camera Access Denied</AlertTitle>
                <AlertDescription>
                  Please allow camera access to use this feature.
                </AlertDescription>
              </Alert>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/30 flex justify-center items-center">
            <div className="flex-1"></div>
            <div className="flex-1 flex justify-center">
                <Button
                    size="lg"
                    onClick={handleTakePhoto}
                    disabled={!hasCameraPermission || isCapturing}
                    className="rounded-full h-20 w-20 border-4 border-white bg-transparent hover:bg-white/20"
                >
                    {isCapturing ? (
                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                    ) : (
                    <div className="h-16 w-16 rounded-full bg-white"></div>
                    )}
                </Button>
            </div>
            <div className="flex-1 flex justify-end">
                {canSwitchCamera && hasCameraPermission && (
                <Button variant="ghost" onClick={handleSwitchCamera} className="text-white h-12 w-12 rounded-full hover:bg-white/20 hover:text-white">
                    <RotateCw className="h-6 w-6" />
                </Button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default TakePhoto;
