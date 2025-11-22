'use client';

import { AnswerTravelQueryOutput } from '@/ai/flows/answer-travel-query';
import { ImageBasedItemCheckOutput } from '@/ai/flows/image-based-item-check';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import React, { useState } from 'react';

type SearchResult = (AnswerTravelQueryOutput | ImageBasedItemCheckOutput) & { type: 'text' | 'image' };
type Item = ImageBasedItemCheckOutput['items'][0];

const FlippableCard = ({ item }: { item: Item }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className={`flip-card ${isFlipped ? 'flipped' : ''}`} onClick={() => setIsFlipped(!isFlipped)}>
      <div className="flip-card-inner relative" style={{ height: '230px' }}>
        <div className="flip-card-front">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex justify-between items-start">
                <span>{item.detected_name}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-2">
                  <Info className="h-5 w-5 text-muted-foreground" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div
                  className={`flex flex-col items-center justify-center p-4 rounded-lg ${
                    item.carry_on === 'Yes' ? 'bg-green-100/50 dark:bg-green-900/20' : 'bg-red-100/50 dark:bg-red-900/20'
                  }`}
                >
                  {item.carry_on === 'Yes' ? (
                    <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                  ) : (
                    <XCircle className="h-8 w-8 text-red-500 mb-2" />
                  )}
                  <h4 className="font-semibold">Cabin Bag</h4>
                  <Badge variant={item.carry_on === 'Yes' ? 'success' : 'destructive'} className="mt-1">
                    {item.carry_on}
                  </Badge>
                </div>
                <div
                  className={`flex flex-col items-center justify-center p-4 rounded-lg ${
                    item.checked_bag === 'Yes' ? 'bg-green-100/50 dark:bg-green-900/20' : 'bg-red-100/50 dark:bg-red-900/20'
                  }`}
                >
                  {item.checked_bag === 'Yes' ? (
                    <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                  ) : (
                    <XCircle className="h-8 w-8 text-red-500 mb-2" />
                  )}
                  <h4 className="font-semibold">Check-in bag</h4>
                  <Badge variant={item.checked_bag === 'Yes' ? 'success' : 'destructive'} className="mt-1">
                    {item.checked_bag}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="flip-card-back">
          <Card className="h-full flex flex-col justify-center items-center">
            <CardContent className="text-center">
              <CardTitle className="mb-2">Rule</CardTitle>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {item.notes || 'No specific rule provided.'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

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

  if (result.type === 'image' && 'items' in result) {
    const { items, advice } = result;
    return (
      <Card className="animate-in fade-in-50">
        <CardHeader>
          <CardTitle>Item Check Results</CardTitle>
          <CardDescription>{advice}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, index) => (
            <FlippableCard key={index} item={item} />
          ))}
        </CardContent>
      </Card>
    );
  }

  return null;
};

export default ResultDisplay;
