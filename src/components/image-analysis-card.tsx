'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { AnalyzeImageOutput } from '@/ai/flows/analyze-image-for-cleanliness';
import { Bot, Star } from 'lucide-react';

type ImageAnalysisCardProps = {
  analysis: AnalyzeImageOutput | null;
  isLoading: boolean;
};

const ScoreCircle = ({ score }: { score: number }) => (
  <div
    className="relative flex h-32 w-32 items-center justify-center rounded-full"
    style={{ background: `conic-gradient(hsl(var(--primary)) ${score * 3.6}deg, hsl(var(--muted)) 0deg)` }}
  >
    <div className="absolute flex h-[118px] w-[118px] items-center justify-center rounded-full bg-card">
      <span className="text-4xl font-bold text-primary">{score}</span>
      <span className="text-xl font-medium text-muted-foreground">%</span>
    </div>
  </div>
);

const AssessmentList = ({ assessment }: { assessment: string }) => {
  const points = assessment.split('\n').map(item => item.replace(/^- /, '')).filter(Boolean);
  return (
    <ul className="space-y-2 text-sm text-muted-foreground text-left w-full">
      {points.map((point, index) => (
        <li key={index} className="flex items-start gap-2">
          <Star className="h-4 w-4 mt-0.5 text-yellow-500 flex-shrink-0" />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  )
}

export default function ImageAnalysisCard({ analysis, isLoading }: ImageAnalysisCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Analysis</CardTitle>
        <CardDescription>The AI's assessment of the room's cleanliness.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="h-32 w-32 rounded-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : analysis ? (
          <div className="flex flex-col items-center gap-6 text-center">
            <ScoreCircle score={analysis.cleanlinessScore} />
            <AssessmentList assessment={analysis.assessment} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center text-sm text-muted-foreground min-h-[150px]">
            <Bot className="h-8 w-8 mb-2" />
            <p>Analysis results will appear here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
