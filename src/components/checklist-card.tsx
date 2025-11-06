'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ListChecks } from 'lucide-react';
import type { GenerateChecklistFromImageOutput } from '@/ai/flows/generate-checklist-from-image';

type AIGeneratedChecklistItem = GenerateChecklistFromImageOutput['checklist'][0];

type ChecklistCardProps = {
  isLoading: boolean;
  isAnalysisComplete: boolean;
  checklistItems: AIGeneratedChecklistItem[];
  onCheckedChange: (item: string, isChecked: boolean) => void;
};

export default function ChecklistCard({
  isLoading,
  isAnalysisComplete,
  checklistItems,
  onCheckedChange,
}: ChecklistCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>AI-Verified Checklist</CardTitle>
        <CardDescription>Items are automatically checked by AI analysis.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-2">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : checklistItems.length > 0 ? (
          <div className="space-y-2">
            {checklistItems.map((item) => (
              <div key={item.item} className="flex items-center space-x-3">
                <Checkbox
  id={item.item}
  checked={item.checked}
  disabled
/>
                <Label htmlFor={item.item} className="text-sm font-normal">
                  {item.item}
                </Label>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center text-sm text-muted-foreground min-h-[150px]">
            <ListChecks className="h-8 w-8 mb-2" />
            <p>Checklist will be populated after analysis.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
