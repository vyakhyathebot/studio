
'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ArrowLeft, Loader2, RotateCw, Check, X } from 'lucide-react';
import Image from 'next/image';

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
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const { toast } = useToast();

  const cleanupStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices()
      .then(availableDevices => {
        const videoDevices = availableDevices.filter(device => device.kind === 'videoinput');
        setDevices(videoDevices);
      })
      .catch(err => console.error("Error enumerating devices: ", err));
  }, []);

  useEffect(() => {
    let isMounted = true;

    const getCameraPermission = async () => {
      if (stream) {
        cleanupStream();
      }
      
      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode }
        });
        if (isMounted) {
          setStream(newStream);
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = newStream;
          }
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        if (isMounted) {
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings.',
          });
        }
      }
    };

    if (!capturedImage) {
        getCameraPermission();
    }

    return () => {
      isMounted = false;
      if (stream) {
        cleanupStream();
      }
    };
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode, capturedImage]);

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
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedImage(dataUrl);
      }
      setIsCapturing(false);
    }
  };

  const handleConfirmPhoto = () => {
    if (capturedImage) {
        cleanupStream();
        onPhotoTaken(capturedImage);
    }
  }

  const handleRetakePhoto = () => {
    setCapturedImage(null);
  }

  const handleSwitchCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };
  
  const canSwitchCamera = devices.length > 1;

  const handleBack = () => {
    cleanupStream();
    onBack();
  }

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
      <div className="relative w-full h-full">
        {capturedImage ? (
           <Image src={capturedImage} alt="Captured image" layout="fill" objectFit="contain" />
        ) : (
            <>
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden"></canvas>
            </>
        )}
        
        <div className="absolute top-4 left-4 z-10">
          <Button variant="ghost" onClick={capturedImage ? handleRetakePhoto : handleBack} className="text-white hover:bg-white/20 hover:text-white">
            {capturedImage ? <X className="h-6 w-6 text-red-500" /> : <ArrowLeft className="h-6 w-6" />}
          </Button>
        </div>

        {hasCameraPermission === null && !capturedImage && (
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
            {capturedImage ? (
                <div className="flex w-full justify-around items-center">
                     <Button
                        size="lg"
                        onClick={handleRetakePhoto}
                        className="rounded-full h-20 w-20 bg-transparent hover:bg-red-500/20 text-red-500 flex items-center justify-center"
                        aria-label="Retake Photo"
                    >
                        <X className="h-10 w-10" />
                    </Button>
                    <Button
                        size="lg"
                        onClick={handleConfirmPhoto}
                        className="rounded-full h-20 w-20 bg-transparent hover:bg-green-500/20 text-white flex items-center justify-center"
                        aria-label="Confirm Photo"
                    >
                        <Check className="h-10 w-10 text-green-500" />
                    </Button>
                </div>
            ) : (
                <>
                    <div className="flex-1"></div>
                    <div className="flex-1 flex justify-center">
                        <Button
                            size="lg"
                            onClick={handleTakePhoto}
                            disabled={!hasCameraPermission || isCapturing}
                            className="rounded-full h-20 w-20 border-4 border-white bg-transparent hover:bg-white/20 text-white"
                            aria-label="Take Photo"
                        >
                            {isCapturing ? (
                            <Loader2 className="h-8 w-8 animate-spin" />
                            ) : (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="48"
                                  height="48"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <circle cx="12" cy="12" r="10" fill="white" />
                                  <circle cx="12" cy="12" r="9.5" stroke="black" strokeWidth="1" />
                                  <circle cx="12" cy="12" r="8" fill="white" />
                                </svg>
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
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default TakePhoto;
