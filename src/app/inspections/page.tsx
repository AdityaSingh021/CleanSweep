'use client';

import { useState } from 'react';
import { useMemoFirebase, useCollection, useFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Home, Building, CheckCircle, XCircle, User } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AppLayout from '@/components/app-layout';

type InspectionStatus = 'all' | 'approved' | 'rejected';

export default function InspectionsPage() {
  const { firestore } = useFirebase();
  const [filter, setFilter] = useState<InspectionStatus>('all');

  const inspectionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    
    const baseCollection = collection(firestore, 'inspections');

    if (filter !== 'all') {
      return query(baseCollection, where('status', '==', filter));
    }
    
    return query(baseCollection, orderBy('inspectionTimestamp', 'desc'));

  }, [firestore, filter]);

  const { data: inspections, isLoading, error } = useCollection(inspectionsQuery);

  const getScoreColor = (score: number) => {
    if (score > 80) return 'bg-green-100 text-green-800 border-green-200';
    if (score > 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="aspect-video w-full" />
              </CardContent>
              <CardFooter>
                 <Skeleton className="h-4 w-1/4" />
              </CardFooter>
            </Card>
          ))}
        </div>
      )
    }

    if (error) {
      return (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Loading Inspections</AlertTitle>
            <AlertDescription>
                Could not load inspection history. Please try again later. The database may require a special index for this query.
            </AlertDescription>
        </Alert>
      )
    }

    if (!inspections?.length) {
      return (
        <Card>
            <CardContent className="pt-6">
                <p>No inspections found for the "{filter}" filter.</p>
            </CardContent>
        </Card>
      )
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {inspections?.map((inspection) => (
          <Card key={inspection.id} className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="capitalize flex items-center gap-2">
                      {inspection.status === 'approved' ? <CheckCircle className="h-5 w-5 text-green-600" /> : <XCircle className="h-5 w-5 text-red-600" />}
                      {inspection.status}
                    </CardTitle>
                    <CardDescription>
                        {inspection.inspectionTimestamp ? format(inspection.inspectionTimestamp.toDate(), 'PPP p') : 'Date not available'}
                    </CardDescription>
                  </div>
                   <Badge className={cn(getScoreColor(inspection.analysis.cleanlinessScore))}>
                        {inspection.analysis.cleanlinessScore}%
                    </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <div className="aspect-video relative">
                    <Image src={inspection.imageUrl} alt="Inspection" fill className="rounded-lg object-cover" />
                </div>
                 <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Building className="h-4 w-4" />
                        <span>{inspection.propertyName || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Home className="h-4 w-4" />
                        <span>{inspection.roomName || 'N/A'}</span>
                    </div>
                </div>
                 <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1">
                        <AccordionTrigger>View Checklist</AccordionTrigger>
                        <AccordionContent>
                           <div className="space-y-2">
                            {inspection.checklist?.map((item: any) => (
                                <div key={item.item} className="flex items-center space-x-2">
                                <Checkbox id={`${inspection.id}-${item.item}`} checked={item.checked} disabled />
                                <Label htmlFor={`${inspection.id}-${item.item}`} className="text-sm font-normal">{item.item}</Label>
                                </div>
                            ))}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
                
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 text-xs text-muted-foreground">
                <p className="flex items-center gap-1"><User className="h-3 w-3" /> Submitted by: {inspection.househelpName || 'N/A'}</p>
                <p className="flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Reviewed by: {inspection.supervisorName || 'N/A'}</p>
            </CardFooter>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-2xl font-bold">Inspection History</h1>
          <div className="flex items-center gap-2">
              <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All</Button>
              <Button variant={filter === 'approved' ? 'default' : 'outline'} onClick={() => setFilter('approved')}>Approved</Button>
              <Button variant={filter === 'rejected' ? 'default' : 'outline'} onClick={() => setFilter('rejected')}>Rejected</Button>
          </div>
        </div>
        
        {renderContent()}

      </div>
    </AppLayout>
  );
}
