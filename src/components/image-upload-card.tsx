
'use client';

import Image from 'next/image';
import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, Loader2, Image as ImageIcon, Wand2, Send, RotateCcw } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { analyzeImage, type AnalyzeImageOutput } from '@/ai/flows/analyze-image-for-cleanliness';
import { generateChecklistFromImage, type GenerateChecklistFromImageOutput } from '@/ai/flows/generate-checklist-from-image';
import { ScrollArea } from './ui/scroll-area';
import ImageAnalysisCard from './image-analysis-card';
import ChecklistCard from './checklist-card';
import { DialogClose } from './ui/dialog';
import { useFirebase } from '@/firebase';
import { useUser } from '@/hooks/use-user';
import { collection, serverTimestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type Room = {
  id: string;
  name: string;
  propertyId: string;
};

type ImageUploadCardProps = {
  room: Room;
  propertyName: string;
};

type AIGeneratedChecklistItem = GenerateChecklistFromImageOutput['checklist'][0];

const checklistPrompts = {
  room: 'Floor cleaned\nCurtains tidy and SOP aligned\nFurniture dust-free\nMirror & glass cleaned\nBed made properly\nBlanket/Duvet folded properly',
  bathroom: 'Floor clean & dry\nToilet cleaned\nMirror & sink spotless\nShower area clean\nTowels placed properly\nToiletries provided\nTrash bin empty',
};


export default function ImageUploadCard({ room, propertyName }: ImageUploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [checklistType, setChecklistType] = useState<'room' | 'bathroom'>('room');
  const [customChecklist, setCustomChecklist] = useState(checklistPrompts.room);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeImageOutput | null>(null);
  const [checklistResult, setChecklistResult] = useState<AIGeneratedChecklistItem[]>([]);
  const { toast } = useToast();
  const { firestore } = useFirebase();
  const { user } = useUser();

  useEffect(() => {
    setCustomChecklist(checklistPrompts[checklistType]);
  }, [checklistType]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImageUrl(result);
        handleReset();
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleReset = () => {
      setIsAnalysisComplete(false);
      setAnalysisResult(null);
      setChecklistResult([]);
  }

  const handleAnalyzeClick = async () => {
    if (!imageUrl) {
      toast({ variant: 'destructive', title: 'Image Required', description: 'Please upload an image.' });
      return;
    }
    if (!customChecklist.trim()) {
      toast({
        variant: 'destructive',
        title: 'Checklist Required',
        description: 'Please provide a checklist for the AI to verify.',
      });
      return;
    }
    setIsLoading(true);
    handleReset();

    try {
      const [analysisRes, checklistRes] = await Promise.all([
        analyzeImage({ photoDataUri: imageUrl }),
        generateChecklistFromImage({ photoDataUri: imageUrl, customChecklist }),
      ]);
      
      const checkedItems = checklistRes.checklist.filter(item => item.checked).length;
      const totalItems = checklistRes.checklist.length;
      const calculatedScore = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

      setAnalysisResult({
        ...analysisRes,
        cleanlinessScore: calculatedScore
      });

      setChecklistResult(checklistRes.checklist);
      setIsAnalysisComplete(true);
      toast({
          title: 'Analysis Complete',
          description: 'Review the AI analysis below before sending for review.',
      });

    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'The AI could not analyze the image. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendForReview = async () => {
      if (!firestore || !user) {
          toast({ variant: 'destructive', title: 'Error', description: 'Database not available or user not logged in.' });
          return;
      }
      setIsSubmitting(true);
      
      const stagedInspectionData = {
        imageUrl: imageUrl,
        checklist: checklistResult,
        analysis: analysisResult,
        checklistType: checklistType,
        customChecklist: customChecklist,
        room: room,
        propertyName: propertyName,
        stagedAt: serverTimestamp(),
        househelpId: user.uid,
        househelpName: user.displayName,
      };

      try {
        const stagedCol = collection(firestore, 'stagedInspections');
        await addDocumentNonBlocking(stagedCol, stagedInspectionData);
        toast({
            title: 'Sent for Review',
            description: 'The inspection is now in the supervisor\'s queue.',
        });
      } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: 'Could not send for review. Please try again.',
        });
      } finally {
          setIsSubmitting(false);
      }
  }

  const handleChecklistChange = (item: string, checked: boolean) => {
    setChecklistResult(prev => {
        const newChecklist = prev.map(i => i.item === item ? { ...i, checked } : i);
        
        const checkedItems = newChecklist.filter(item => item.checked).length;
        const totalItems = newChecklist.length;
        const newScore = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

        if (analysisResult) {
            setAnalysisResult({
                ...analysisResult,
                cleanlinessScore: newScore
            });
        }
        
        return newChecklist;
    });
  };

  return (
    <Card className="border-none shadow-none">
      <CardContent className="p-1">
        <ScrollArea className="h-[70vh] p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Upload and Setup */}
            <div className="space-y-4">
                <div className="aspect-video relative bg-muted rounded-lg flex items-center justify-center border border-dashed">
                    {imageUrl ? (
                    <Image
                        src={imageUrl}
                        alt="Uploaded room"
                        fill
                        className="object-cover rounded-lg"
                    />
                    ) : (
                    <div className="flex flex-col items-center text-center text-muted-foreground">
                        <ImageIcon className="h-12 w-12 mb-2" />
                        <p>Image preview will appear here</p>
                    </div>
                    )}
                    {(isLoading || isSubmitting) && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg z-20">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                    )}
                </div>
                <div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*"
                    />
                    <Button onClick={() => fileInputRef.current?.click()} disabled={isLoading || isSubmitting} variant="outline" className="w-full">
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Image
                    </Button>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="checklist-type">Checklist Type</Label>
                    <Select value={checklistType} onValueChange={(value) => setChecklistType(value as 'room' | 'bathroom')} disabled={isLoading || isAnalysisComplete || isSubmitting}>
                        <SelectTrigger id="checklist-type">
                            <SelectValue placeholder="Select checklist type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="room">Room</SelectItem>
                            <SelectItem value="bathroom">Bathroom</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="checklist-prompt">Checklist Prompt</Label>
                   <Textarea 
  id="checklist-prompt"
  className="min-h-[100px] bg-muted cursor-not-allowed"
  value={customChecklist}
  readOnly
/>

                </div>

                {!isAnalysisComplete ? (
                     <Button onClick={handleAnalyzeClick} disabled={isLoading || !imageUrl || isSubmitting} className="w-full mt-4">
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                        Analyze Image
                    </Button>
                ) : (
                    <div className="flex gap-2 mt-4">
                         <Button onClick={handleReset} variant="outline" className="w-full" disabled={isSubmitting}>
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Start Over
                        </Button>
                        <DialogClose asChild>
                            <Button onClick={handleSendForReview} className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                Send for Review
                            </Button>
                        </DialogClose>
                    </div>
                )}
            </div>

            {/* Right Column: Analysis Results */}
            <div className="space-y-6">
                <ImageAnalysisCard analysis={analysisResult} isLoading={isLoading} />
                <ChecklistCard 
                    isLoading={isLoading} 
                    isAnalysisComplete={isAnalysisComplete}
                    checklistItems={checklistResult}
                    onCheckedChange={handleChecklistChange}
                />
            </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

    