
'use client';

import { answerTravelQuery, AnswerTravelQueryOutput } from '@/ai/flows/answer-travel-query';
import { imageBasedItemCheck, ImageBasedItemCheckOutput } from '@/ai/flows/image-based-item-check';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Camera, Loader2, Search, X, Upload, ArrowLeft, Ticket, Briefcase, Backpack, Luggage, User, Shield, Clock, UserCheck, PlaneTakeoff, Plane, PlaneLanding, BaggageClaim, Building2, Globe, MapPin } from 'lucide-react';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import TakePhoto from '@/components/TakePhoto';
import { imageCompressionService } from '@/lib/image-compression';
import { useAnalytics } from '@/firebase';
import { logEvent } from 'firebase/analytics';

type SearchResult = (AnswerTravelQueryOutput | ImageBasedItemCheckOutput) & { type: 'text' | 'image' };

const iconComponents = [Ticket, Briefcase, Backpack, Luggage, User, Shield, Clock, UserCheck, PlaneTakeoff, Plane, PlaneLanding, BaggageClaim, Building2, Globe, MapPin];

const LoadingScreen = () => (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-white p-4 overflow-hidden">
      <div className="relative w-full max-w-full overflow-hidden">
        <div className="flex animate-slide" style={{ animationDuration: '20s' }}>
          <div className="flex w-max items-center justify-around">
              {iconComponents.map((Icon, index) => (
                  <div key={`first-${index}`} className="px-4">
                      <Icon className="h-8 w-8 text-gray-500" />
                  </div>
              ))}
          </div>
          <div className="flex w-max items-center justify-around">
              {iconComponents.map((Icon, index) => (
                  <div key={`second-${index}`} className="px-4">
                      <Icon className="h-8 w-8 text-gray-500" />
                  </div>
              ))}
          </div>
        </div>
      </div>
      <p className="mt-8 text-lg text-gray-600 animate-pulse">Checking regulations...</p>
    </div>
  );

const ResultDisplay = dynamic(() => import('@/components/ResultDisplay'), {
  loading: () => <LoadingSkeleton />,
});

const LoadingSkeleton = () => (
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-3/4" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
    </Card>
  );

export default function Home() {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCameraView, setShowCameraView] = useState(false);
  const [showCameraOptions, setShowCameraOptions] = useState(false);
  const [showPlaceholder, setShowPlaceholder] = useState(true);
  const analytics = useAnalytics();

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js').then(registration => {
          console.log('ServiceWorker registration successful with scope: ', registration.scope);
        }, err => {
          console.log('ServiceWorker registration failed: ', err);
        });
      });
    }
  }, []);

  const handleTextSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    setIsLoading(true);
    setResult(null);

    if (analytics) {
      logEvent(analytics, 'search', {
        search_term: query,
        search_type: 'text',
      });
    }

    try {
      const res = await answerTravelQuery({ query: query });
      setResult({ ...res, type: 'text' });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to get an answer. Please try again.',
      });
      setResult(null); // Ensure no partial results are shown on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageSearch = async (file: File) => {
    if (!file || isLoading) return;

    setIsLoading(true);
    setShowCameraOptions(false);
    setResult(null);
    setQuery(`Searching for item: ${file.name}`);

    if (analytics) {
      logEvent(analytics, 'search', {
        search_term: file.name,
        search_type: 'image',
      });
    }

    try {
      const photoDataUri = await imageCompressionService.compress(file);
      const res = await imageBasedItemCheck({ photoDataUri });
      setResult({ ...res, type: 'image' });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Image Analysis Failed',
        description: 'Could not analyze the image. Please try another one.',
      });
      setResult(null);
    } finally {
      setIsLoading(false);
      setQuery('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setShowCameraOptions(false);
      handleImageSearch(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  const clearSearch = () => {
    setQuery('');
  };
  
  const resetSearch = () => {
    setResult(null);
    setQuery('');
    setShowPlaceholder(true);
  };

  const handlePhotoTaken = (imageSrc: string) => {
    fetch(imageSrc)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
        setShowCameraView(false);
        handleImageSearch(file);
      });
  };

  if (showCameraView) {
    return <TakePhoto onPhotoTaken={handlePhotoTaken} onBack={() => setShowCameraView(false)} />;
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (result) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center bg-white p-4 font-body">
        <div className="w-full max-w-5xl">
            <Button variant="ghost" onClick={resetSearch} className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Search
            </Button>
            <Suspense fallback={<LoadingSkeleton />}>
              <ResultDisplay result={result} />
            </Suspense>
        </div>
      </main>
    );
  }

  if (showCameraOptions) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-white p-4 font-body">
        <div className="w-full max-w-5xl flex flex-col items-center">
          <Button variant="ghost" onClick={() => setShowCameraOptions(false)} className="absolute top-4 left-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Search
          </Button>
          <div className="flex flex-col gap-4 w-full max-w-xs">
            <Button
              variant="outline"
              className="h-24 text-xl"
              onClick={() => {
                fileInputRef.current?.click();
              }}
            >
              <Upload className="mr-4 h-6 w-6" />
              Upload Image
            </Button>
            <Button
              variant="outline"
              className="h-24 text-xl"
              onClick={() => {
                setShowCameraView(true);
                setShowCameraOptions(false);
              }}
            >
              <Camera className="mr-4 h-6 w-6" />
              Use Camera
            </Button>
          </div>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-white p-4 font-body">
      <div className="flex w-full max-w-5xl flex-col items-center text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
          Airport
        </h1>
        <p className="mt-2 text-lg text-gray-600">Doubt to Destination.</p>

        <div className="mt-8 flex w-full max-w-xl items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-16 w-16 flex-shrink-0 rounded-full bg-white border-gray-300 shadow-md transition-transform hover:scale-105 hover:bg-gray-50"
            onClick={() => setShowCameraOptions(true)}
aria-label="Search with an image"
          >
            <Camera className="h-8 w-8 text-gray-900" />
          </Button>
          

          <form onSubmit={handleTextSearch} className="relative w-full">
          <div className="relative flex items-center h-16 w-full">
              {showPlaceholder && (
                <div className="pointer-events-none absolute left-6 flex items-baseline">
                  <span className="text-lg text-gray-500">Can I take my&nbsp;</span>
                  <span className="animate-typing-container relative text-lg text-gray-900 font-medium">
                    <span className="animate-typing-text [animation-duration:9s] after:animate-caret before:animate-typing-content before:[animation-duration:9s]"></span>
                  </span>
                </div>
              )}
              <Input
                type="text"
                value={query}
                onFocus={() => {
                  setShowPlaceholder(false);
                  if (!query.startsWith('Can I take my ')) {
                    setQuery('Can I take my ');
                  }
                }}
                onBlur={() => {
                  if (!query || query === 'Can I take my ') {
                    setShowPlaceholder(true);
                    setQuery('');
                  }
                }}
                onChange={(e) => {
                  setQuery(e.target.value)
                  if(e.target.value) {
                    setShowPlaceholder(false);
                  }
                }}
                className="h-full w-full rounded-full border border-gray-200 bg-transparent pl-6 pr-16 text-lg text-gray-900 shadow-lg focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-14 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full text-gray-500 hover:text-gray-900 z-10"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </Button>
            )}
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full text-gray-500 transition-transform hover:scale-105 hover:text-gray-800 z-10"
              aria-label="Submit search"
              disabled={!query.trim()}
            >
              <Search className="h-6 w-6" />
            </Button>
          </form>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
      </div>
    </main>
  );
}
