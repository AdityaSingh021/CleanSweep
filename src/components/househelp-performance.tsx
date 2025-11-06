'use client';
import { useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Activity, Target } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import AnalyticsCard from './analytics-card';
import { localUsers } from '@/lib/users';
import { notFound } from 'next/navigation';

function StatCard({ title, value, icon, isLoading }: { title: string; value: string | number; icon: React.ReactNode; isLoading: boolean; }) {
    return (
      <Card className="animate-fade-in-up">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <div className="text-muted-foreground">{icon}</div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <div className="text-2xl font-bold">{value}</div>
          )}
        </CardContent>
      </Card>
    );
  }

export default function HousehelpPerformance({ househelpId }: { househelpId: string }) {
    const { firestore } = useFirebase();

    const user = useMemo(() => localUsers.find(u => u.id === househelpId), [househelpId]);

    const inspectionsQuery = useMemoFirebase(
        () => (firestore && user ? query(collection(firestore, 'inspections'), where('househelpId', '==', user.uid)) : null),
        [firestore, user]
    );
    const { data: inspections, isLoading: isLoadingInspections } = useCollection(inspectionsQuery);

    const stats = useMemo(() => {
        if (!inspections) {
          return { totalInspections: 0, averageScore: 0 };
        }
        const totalInspections = inspections.length;
        const totalScore = inspections.reduce((acc, curr) => acc + curr.analysis.cleanlinessScore, 0);
        const averageScore = totalInspections > 0 ? Math.round(totalScore / totalInspections) : 0;
        return { totalInspections, averageScore };
      }, [inspections]);

    if (!user) {
        notFound();
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center gap-4 mb-8">
                <Avatar className="h-16 w-16">
                    <AvatarFallback className="text-2xl">{user?.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-3xl font-bold">{user?.displayName}</h1>
                    <p className="text-muted-foreground">{user?.email}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <div className="mt-6">
              <AnalyticsCard househelpId={user.uid} />
            </div>
        </div>
    )
}
