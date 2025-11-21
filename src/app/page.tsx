'use client';

import { answerTravelQuery, AnswerTravelQueryOutput } from '@/ai/flows/answer-travel-query';
import { imageBasedItemCheck, ImageBasedItemCheckOutput } from '@/ai/flows/image-based-item-check';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Camera, CheckCircle2, Loader2, Search, X, XCircle } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

type SearchResult = (AnswerTravelQueryOutput | ImageBasedItemCheckOutput) & { type: 'text' | 'image' };

const placeholders = [
  'Can I bring a power bank?',
  'Are liquids allowed in carry-on?',
  'How early should I arrive at the airport?',
  'Can I take knitting needles on a plane?',
  'Is my laptop allowed in checked baggage?',
];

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

const ResultDisplay = ({ result }: { result: SearchResult }) => {
  if (result.type === 'text' && 'answer' in result) {
    return (
      <Card className="animate-in fade-in-50">
        <CardHeader>
          <CardTitle>Your Answer</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="leading-relaxed">{result.answer}</p>
        </CardContent>
      </Card>
    );
  }

  if (result.type === 'image' && 'allowedInCarryOn' in result) {
    return (
      <Card className="animate-in fade-in-50">
        <CardHeader>
          <CardTitle>Item Check Results</CardTitle>
          <CardDescription>{result.reason}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div
            className={`flex flex-col items-center justify-center p-6 rounded-lg ${
              result.allowedInCarryOn ? 'bg-green-100/50 dark:bg-green-900/20' : 'bg-red-100/50 dark:bg-red-900/20'
            }`}
          >
            {result.allowedInCarryOn ? (
              <CheckCircle2 className="h-10 w-10 text-green-500 mb-2" />
            ) : (
              <XCircle className="h-10 w-10 text-red-500 mb-2" />
            )}
            <h3 className="font-semibold text-lg">Carry-On</h3>
            <Badge variant={result.allowedInCarryOn ? 'default' : 'destructive'} className="mt-1 bg-green-500/10 text-green-700 dark:bg-green-500/10 dark:text-green-400 border-green-500/20 data-[state=destructive]:bg-red-500/10 data-[state=destructive]:text-red-700 dark:data-[state=destructive]:bg-red-500/10 dark:data-[state=destructive]:text-red-400 data-[state=destructive]:border-red-500/20">
              {result.allowedInCarryOn ? 'Allowed' : 'Not Allowed'}
            </Badge>
          </div>
          <div
            className={`flex flex-col items-center justify-center p-6 rounded-lg ${
              result.allowedInChecked ? 'bg-green-100/50 dark:bg-green-900/20' : 'bg-red-100/50 dark:bg-red-900/20'
            }`}
          >
            {result.allowedInChecked ? (
              <CheckCircle2 className="h-10 w-10 text-green-500 mb-2" />
            ) : (
              <XCircle className="h-10 w-10 text-red-500 mb-2" />
            )}
            <h3 className="font-semibold text-lg">Checked Bag</h3>
            <Badge variant={result.allowedInChecked ? 'default' : 'destructive'} className="mt-1 bg-green-500/10 text-green-700 dark:bg-green-500/10 dark:text-green-400 border-green-500/20 data-[state=destructive]:bg-red-500/10 data-[state=destructive]:text-red-700 dark:data-[state=destructive]:bg-red-500/10 dark:data-[state=destructive]:text-red-400 data-[state=destructive]:border-red-500/20">
              {result.allowedInChecked ? 'Allowed' : 'Not Allowed'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
};

export default function Home() {
  const [query, setQuery] = useState('');
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    // Reset file input to allow re-selection of the same file
    if(e.target) {
      e.target.value = '';
    }
  };

  const clearSearch = () => {
    setQuery('');
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4">
      <div className="flex w-full max-w-3xl flex-col items-center text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          Airport
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">Doubt to Destination.</p>

        <form onSubmit={handleTextSearch} className="mt-8 w-full">
          <div className="relative w-full rounded-full shadow-lg bg-background/80 backdrop-blur-sm border">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full text-muted-foreground hover:text-primary"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Search with an image"
              disabled={isLoading}
            >
              <Camera className="h-6 w-6" />
            </Button>
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={animatedPlaceholder}
              className="h-20 w-full rounded-full border-none bg-transparent pl-16 pr-28 text-lg focus-visible:ring-0 focus-visible:ring-offset-0"
              disabled={isLoading}
            />
            {query && !isLoading && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-[5.5rem] top-1/2 -translate-y-1/2 h-10 w-10 rounded-full text-muted-foreground hover:text-primary"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </Button>
            )}
            <Button
              type="submit"
              variant="default"
              size="icon"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105"
              aria-label="Submit search"
              disabled={isLoading || (!query.trim() && !isLoading)}
            >
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <Search className="h-6 w-6" />
              )}
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
              disabled={isLoading}
            />
          </div>
        </form>

        <div className="mt-8 w-full text-left">
          {isLoading && <LoadingSkeleton />}
          {result && !isLoading && <ResultDisplay result={result} />}
        </div>
      </div>
    </main>
  );
}
