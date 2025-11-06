'use client';

import { useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { useUser } from '@/hooks/use-user';
import AnalyticsCard from './analytics-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { Activity, Target, Building, Home } from 'lucide-react';
import { collection, query, orderBy, limit, where } from 'firebase/firestore';
import { Badge } from './ui/badge';
import { format } from 'date-fns';
import { useRole } from '@/hooks/use-role';
import { cn } from '@/lib/utils';

function StatCard({
  title,
  value,
  icon,
  isLoading,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-1/4" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

function RecentInspections({ inspections, isLoading }: { inspections: any[] | null; isLoading: boolean }) {
    const getScoreColor = (score: number) => {
        if (score > 80) return 'bg-green-100 text-green-800 border-green-200';
        if (score > 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        return 'bg-red-100 text-red-800 border-red-200';
    };

  return (
    <Card className="md:col-span-2 lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Inspections</CardTitle>
        <CardDescription>A look at the latest cleanliness reviews.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : inspections && inspections.length > 0 ? (
          <div className="space-y-4">
            {inspections.map((inspection) => (
              <div key={inspection.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                   <div className="flex items-center gap-2 font-medium">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <span>{inspection.propertyName}</span>
                        <span className="text-muted-foreground">/</span>
                        <Home className="h-4 w-4 text-muted-foreground" />
                        <span>{inspection.roomName}</span>
                    </div>
                  <p className="text-sm text-muted-foreground">
                    {format(inspection.inspectionTimestamp.toDate(), 'PPP')}
                  </p>
                </div>
                <Badge className={cn('self-start sm:self-center', getScoreColor(inspection.analysis.cleanlinessScore))}>
                  {inspection.analysis.cleanlinessScore}% Clean
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>No inspections have been recorded yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { role } = useRole();

  const inspectionsQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      if (role === 'supervisor') {
          return query(collection(firestore, 'inspections'), orderBy('inspectionTimestamp', 'desc'));
      }
      return query(collection(firestore, 'inspections'), where('househelpId', '==', user.uid), orderBy('inspectionTimestamp', 'desc'));
  }, [firestore, user, role]);

  const recentInspectionsQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      if (role === 'supervisor') {
          return query(collection(firestore, 'inspections'), orderBy('inspectionTimestamp', 'desc'), limit(3));
      }
      return query(collection(firestore, 'inspections'), where('househelpId', '==', user.uid), orderBy('inspectionTimestamp', 'desc'), limit(3));
  }, [firestore, user, role]);

  const { data: inspections, isLoading: isLoadingInspections } = useCollection(inspectionsQuery);
  const { data: recentInspections, isLoading: isLoadingRecent } = useCollection(recentInspectionsQuery);

  const stats = useMemo(() => {
    if (!inspections) {
      return { totalInspections: 0, averageScore: 0 };
    }
    const totalInspections = inspections.length;
    const totalScore = inspections.reduce((acc, curr) => acc + curr.analysis.cleanlinessScore, 0);
    const averageScore = totalInspections > 0 ? Math.round(totalScore / totalInspections) : 0;
    return { totalInspections, averageScore };
  }, [inspections]);


  return (
    <div className="p-4 sm:p-6 lg:p-8">
       <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.displayName || 'User'}!</h1>
      <p className="text-muted-foreground mt-2">
        You are logged in as a {role}. Here is your dashboard overview.
      </p>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          title="Total Inspections"
          value={stats.totalInspections}
          icon={<Activity className="h-4 w-4" />}
          isLoading={isLoadingInspections}
        />
        <StatCard
          title="Average Score"
          value={`${stats.averageScore}%`}
          icon={<Target className="h-4 w-4" />}
          isLoading={isLoadingInspections}
        />
      </div>

       <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <RecentInspections inspections={recentInspections} isLoading={isLoadingRecent} />
        {role === 'supervisor' && <AnalyticsCard />}
      </div>

    </div>
  );
}
