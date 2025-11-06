'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, ListChecks } from 'lucide-react';

type RecommendationsCardProps = {
  recommendations: string[] | null;
  isLoading: boolean;
};

export default function RecommendationsCard({ recommendations, isLoading }: RecommendationsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recommendations</CardTitle>
        <CardDescription>AI-powered suggestions for a cleaner space.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : recommendations ? (
          <ul className="space-y-2 text-sm">
            {recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-3">
                <Lightbulb className="h-4 w-4 mt-0.5 text-accent flex-shrink-0" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center text-center text-sm text-muted-foreground min-h-[100px]">
            <ListChecks className="h-8 w-8 mb-2" />
            <p>Improvement suggestions will appear here after analysis.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
