'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { useUser } from '@/hooks/use-user';
import { collection, serverTimestamp, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Building, Home, CheckCircle2, ShieldAlert, XCircle, User } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';

type Room = {
  id: string;
  name: string;
  propertyId: string;
};

type AIGeneratedChecklistItem = {
  item: string;
  checked: boolean;
};

type AnalysisOutput = {
    cleanlinessScore: number;
    assessment: string;
}

type StagedInspection = {
  id: string;
  imageUrl: string;
  checklist: AIGeneratedChecklistItem[];
  analysis: AnalysisOutput;
  checklistType: string;
  customChecklist: string;
  room: Room;
  propertyName: string;
  stagedAt: any; // Timestamp
  househelpId: string;
  househelpName: string;
};


export default function SupervisorDashboard() {
    const { firestore } = useFirebase();

    const stagedInspectionsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'stagedInspections'), orderBy('stagedAt', 'desc'));
    }, [firestore]);

    const { data: stagedInspections, isLoading } = useCollection<StagedInspection>(stagedInspectionsQuery);
    
    if (isLoading) {
        return <div className="p-8"><Loader2 className="animate-spin" /></div>
    }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Inspections to Verify</h1>
        </div>

        {!stagedInspections || stagedInspections.length === 0 ? (
             <Card className="text-center py-12 animate-fade-in-up">
                <CardContent className="pt-6">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">No inspections are currently waiting for review. Great job!</p>
                </CardContent>
            </Card>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stagedInspections.map((inspection, index) => (
                    <StagedInspectionCard key={inspection.id} inspection={inspection} animationDelay={index * 100}/>
                ))}
            </div>
        )}
    </div>
  );
}


function StagedInspectionCard({ inspection, animationDelay }: { inspection: StagedInspection, animationDelay: number }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                 <Card className="cursor-pointer hover:shadow-lg transition-shadow animate-fade-in-up" style={{ animationDelay: `${animationDelay}ms`}}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <Building className="text-primary" /> {inspection.propertyName}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 pt-1">
                            <Home className="h-4 w-4"/> {inspection.room.name}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="aspect-video relative">
                             <Image src={inspection.imageUrl} alt="Inspection" fill className="rounded-lg object-cover" />
                        </div>
                         <div className="flex justify-between items-center mt-2">
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <User className="h-3 w-3" /> {inspection.househelpName || 'N/A'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {inspection.stagedAt ? new Date(inspection.stagedAt.seconds * 1000).toLocaleString() : 'N/A'}
                            </p>
                         </div>
                    </CardContent>
                </Card>
            </DialogTrigger>
            <DialogContent className="max-w-4xl p-0">
                 <DialogHeader className="p-6 pb-0">
                    <DialogTitle>Verify Inspection: {inspection.propertyName} / {inspection.room.name}</DialogTitle>
                    <DialogDescription>Manually verify the AI's checklist analysis. Your changes will be final.</DialogDescription>
                </DialogHeader>
                <ReviewForm inspection={inspection} onComplete={() => setIsOpen(false)}/>
            </DialogContent>
        </Dialog>
    )
}


function ReviewForm({ inspection, onComplete }: { inspection: StagedInspection, onComplete: () => void }) {
  const [supervisorChecklist, setSupervisorChecklist] = useState<AIGeneratedChecklistItem[]>(() => JSON.parse(JSON.stringify(inspection.checklist))); // Deep copy
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();

  const handleCheckedChange = (item: string, checked: boolean) => {
    setSupervisorChecklist(prev => prev.map(i => i.item === item ? { ...i, checked } : i));
  };
  
  const createFinalInspection = (status: 'approved' | 'rejected') => {
    if (!user) return null;
    
    return {
        status: status,
        imageUrl: inspection.imageUrl,
        checklist: supervisorChecklist,
        analysis: inspection.analysis,
        supervisorId: user.uid,
        supervisorName: user.displayName,
        househelpId: inspection.househelpId,
        househelpName: inspection.househelpName,
        propertyId: inspection.room.propertyId,
        roomId: inspection.room.id,
        roomName: inspection.room.name,
        propertyName: inspection.propertyName,
        inspectionTimestamp: serverTimestamp(),
        checklistType: inspection.checklistType,
    };
  }

  const handleReview = async (status: 'approved' | 'rejected') => {
    if (!firestore || !user || !inspection) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not submit review. User not authenticated or database not available.' });
        return;
    }
    if (status === 'rejected' && !confirm('Are you sure you want to reject this inspection?')) {
        return;
    }
    setIsSubmitting(true);

    const finalInspectionData = createFinalInspection(status);
    if (!finalInspectionData) {
        setIsSubmitting(false);
        return;
    };

    try {
        const inspectionsCol = collection(firestore, 'inspections');
        await addDocumentNonBlocking(inspectionsCol, finalInspectionData);
        await deleteDoc(doc(firestore, 'stagedInspections', inspection.id));

        toast({
          title: `Inspection ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          description: 'The final inspection has been saved to history.',
        });
        onComplete();
      }
      catch (e: any) {
        console.error("Review Error: ", e);
        toast({
            variant: 'destructive',
            title: 'Submission Error',
            description: `There was a problem submitting the review: ${e.message}`,
        });
      }
      finally {
        setIsSubmitting(false);
      }
  };


  return (
     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 items-start">
        {/* Left: Image & Details */}
        <div className="space-y-6">
            <Card>
                <CardContent className="p-0">
                    <div className="aspect-video relative">
                        <Image src={inspection.imageUrl} alt="Inspection to verify" fill className="object-cover rounded-t-lg"/>
                    </div>
                </CardContent>
            </Card>
            <Card>
                 <CardHeader>
                    <CardTitle>AI Analysis</CardTitle>
                 </CardHeader>
                 <CardContent>
                     <div className="flex items-center gap-4">
                        <div className="text-3xl font-bold text-primary">{inspection.analysis.cleanlinessScore}%</div>
                        <p className="text-sm text-muted-foreground">{inspection.analysis.assessment}</p>
                     </div>
                 </CardContent>
            </Card>
        </div>

        {/* Right: Checklist & Actions */}
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Verification Checklist</CardTitle>
                    <CardDescription>Compare with AI and make corrections.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                    {supervisorChecklist.map((checklistItem, index) => {
                    const aiChecked = inspection.checklist[index].checked;
                    const discrepancy = aiChecked !== checklistItem.checked;
                    return (
                        <div key={checklistItem.item} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id={`supervisor-${checklistItem.item}`}
                                    checked={checklistItem.checked}
                                    onCheckedChange={checked => handleCheckedChange(checklistItem.item, !!checked)}
                                    disabled={isSubmitting}
                                />
                                <Label htmlFor={`supervisor-${checklistItem.item}`} className="text-sm font-normal">
                                    {checklistItem.item}
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                {discrepancy && (
                                    <ShieldAlert className="h-5 w-5 text-amber-500" title="Discrepancy with AI" />
                                )}
                                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${aiChecked ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                                    AI: {aiChecked ? 'Pass' : 'Fail'}
                                </span>
                            </div>
                        </div>
                    );
                    })}
                </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
                <Button onClick={() => handleReview('approved')} disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4"/>}
                    Approve
                </Button>
                <Button variant="destructive" onClick={() => handleReview('rejected')} disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4"/>}
                    Reject
                </Button>
            </div>
             <Button variant="outline" className="w-full" onClick={onComplete}>Cancel</Button>
        </div>
    </div>
  )
}
