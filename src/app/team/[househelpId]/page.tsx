'use client';

import AppLayout from "@/components/app-layout";
import HousehelpPerformance from "@/components/househelp-performance";

export default function HousehelpPerformancePage({ params }: { params: { househelpId: string } }) {
    return (
        <AppLayout>
            <HousehelpPerformance househelpId={params.househelpId} />
        </AppLayout>
    )
}
