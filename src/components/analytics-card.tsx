'use client';

import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { format, subMonths } from 'date-fns';
import { Skeleton } from './ui/skeleton';

const chartConfig = {
  score: {
    label: 'Cleanliness Score',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export default function AnalyticsCard({ househelpId }: { househelpId?: string }) {
  const { firestore } = useFirebase();

  const inspectionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    if (househelpId) {
      return query(collection(firestore, 'inspections'), where('househelpId', '==', househelpId));
    }
    return query(collection(firestore, 'inspections'));
  }, [firestore, househelpId]);

  const { data: inspections, isLoading } = useCollection(inspectionsQuery);

  const chartData = useMemo(() => {
    if (!inspections) return [];
    
    const last6Months = Array.from({ length: 6 }, (_, i) => subMonths(new Date(), i));
    
    const monthlyAverages = last6Months.map(monthDate => {
      const monthKey = format(monthDate, 'yyyy-MM');
      const inspectionsInMonth = inspections.filter(
        insp => insp.inspectionTimestamp && format(insp.inspectionTimestamp.toDate(), 'yyyy-MM') === monthKey
      );

      const totalScore = inspectionsInMonth.reduce(
        (acc, curr) => acc + curr.analysis.cleanlinessScore, 0
      );
      const averageScore = inspectionsInMonth.length > 0 ? totalScore / inspectionsInMonth.length : 0;
      
      return {
        month: format(monthDate, 'MMMM'),
        score: Math.round(averageScore),
      };
    }).reverse(); // To have the oldest month first

    return monthlyAverages;
  }, [inspections]);

  return (
    <Card className="lg:col-span-2 animate-fade-in-up">
      <CardHeader>
        <CardTitle>Cleanliness Trends</CardTitle>
        <CardDescription>Average scores over the last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="min-h-[200px] w-full flex items-center justify-center">
             <Skeleton className="h-[250px] w-full" />
          </div>
        ) : inspections && inspections.length > 0 ? (
          <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
            <BarChart accessibilityLayer data={chartData} margin={{ top: 20, right: 20, bottom: 0, left: -10 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <YAxis 
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="score" fill="var(--color-score)" radius={4} />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="min-h-[250px] w-full flex items-center justify-center text-muted-foreground text-sm">
            No inspection data available to display trends.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
