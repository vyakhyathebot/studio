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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import TakePhoto from '@/components/TakePhoto';

type SearchResult = (AnswerTravelQueryOutput | ImageBasedItemCheckOutput) & { type: 'text' | 'image' };

const placeholders = [
  'Can I bring a power bank?',
  'Are liquids allowed in carry-on?',
  'How early should I arrive at the airport?',
  'Can I take knitting needles on a plane?',
  'Is my laptop allowed in checked baggage?',
];

const iconComponents = [Ticket, Briefcase, Backpack, Luggage, User, Shield, Clock, UserCheck, PlaneTakeoff, Plane, PlaneLanding, BaggageClaim, Building2, Globe, MapPin];

const LoadingScreen = () => (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-white p-4 overflow-hidden">
      <div className="flex items-center space-x-4">
        {iconComponents.map((Icon, index) => (
          <div
            key={index}
            className="animate-[slide-in-right_1s_ease-out_forwards]"
            style={{ animationDelay: `${index * 100}ms`, opacity: 0 }}
          >
            <Icon className="h-8 w-8 text-gray-500" />
          </div>
        ))}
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
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [showCameraView, setShowCameraView] = useState(false);

  useEffect(() => {
    let currentPlaceholderIndex = 0;
    let currentText = '';
    let isDeleting = false;
    let typingSpeed = 100;
    let deletingSpeed = 50;
    let delay = 2000;

    const type = () => {
      const fullText = placeholders[currentPlaceholderIndex];
      if (isDeleting) {
        currentText = fullText.substring(0, currentText.length - 1);
      } else {
        currentText = fullText.substring(0, currentText.length + 1);
      }

      setAnimatedPlaceholder(currentText);

      let timeoutDuration = isDeleting ? deletingSpeed : typingSpeed;

      if (!isDeleting && currentText === fullText) {
        isDeleting = true;
        timeoutDuration = delay;
      } else if (isDeleting && currentText === '') {
        isDeleting = false;
        currentPlaceholderIndex = (currentPlaceholderIndex + 1) % placeholders.length;
      }

      timeoutId = setTimeout(type, timeoutDuration);
    };

    let timeoutId = setTimeout(type, typingSpeed);

    return () => clearTimeout(timeoutId);
  }, []);

  const handleTextSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    setIsLoading(true);
    setResult(null);

    try {
      const res = await answerTravelQuery({ query });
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
    setResult(null);
    setQuery(`Searching for item: ${file.name}`);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const photoDataUri = reader.result as string;
      try {
        const res = await imageBasedItemCheck({ photoDataUri });
        setResult({ ...res, type: 'image' });
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Image Analysis Failed',
          description: 'Could not analyze the image. Please try another one.',
        });
        setResult(null); // Ensure no partial results are shown on error
      } finally {
        setIsLoading(false);
        setQuery('');
      }
    };
    reader.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'File Read Error',
        description: 'Could not read the selected file.',
      });
      setIsLoading(false);
      setQuery('');
    };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
  };

  const handlePhotoTaken = (imageSrc: string) => {
    fetch(imageSrc)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
        handleImageSearch(file);
        setShowCameraView(false);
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

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-white p-4 font-body">
      <div className="flex w-full max-w-5xl flex-col items-center text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
          Airport
        </h1>
        <p className="mt-2 text-lg text-gray-600">Doubt to Destination.</p>

        <div className="mt-8 flex w-full max-w-xl items-center gap-2">
          <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="default"
                className="h-16 w-16 flex-shrink-0 rounded-full bg-gray-500 text-white shadow-md transition-transform hover:scale-105 hover:bg-gray-600 animate-slide-in-bounce"
                onClick={() => setIsPopoverOpen(true)}
                aria-label="Search with an image"
              >
                <Camera className="h-12 w-12 animate-flip-horizontal-once" />
              </Button>
            </PopoverTrigger>
            <PopoverContent side="left" align="center" className="w-auto bg-transparent border-none shadow-none p-0">
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  className="justify-start"
                  onClick={() => {
                    fileInputRef.current?.click();
                    setIsPopoverOpen(false);
                  }}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload
                </Button>
                <Button
                  variant="outline"
                  className="justify-start"
                  onClick={() => {
                    setShowCameraView(true);
                    setIsPopoverOpen(false);
                  }}
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Camera
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <form onSubmit={handleTextSearch} className="relative w-full">
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={animatedPlaceholder}
              className="h-16 w-full rounded-full border border-gray-200 bg-white/80 px-6 pr-16 text-lg text-gray-900 shadow-lg backdrop-blur-sm focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-14 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full text-gray-500 hover:text-gray-900"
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
              className="absolute right-2 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full text-gray-500 transition-transform hover:scale-105 hover:text-gray-800"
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
