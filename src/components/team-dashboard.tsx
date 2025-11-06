'use client';
import Link from 'next/link';
import { localUsers } from '@/lib/users';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User } from 'lucide-react';

export default function TeamDashboard() {
    const househelps = localUsers.filter(u => u.role === 'househelp');

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Team Members</h1>
            </div>

            {!househelps || househelps.length === 0 ? (
                <Card className="text-center py-12 animate-fade-in-up">
                    <CardContent className="pt-6">
                        <User className="mx-auto h-12 w-12 text-muted-foreground" />
                        <p className="mt-4 text-muted-foreground">No househelp members found.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {househelps.map((househelp, index) => (
                        <Link href={`/team/${househelp.id}`} key={househelp.id}>
                            <Card className="cursor-pointer hover:shadow-lg transition-shadow animate-fade-in-up" style={{ animationDelay: `${index * 100}ms`}}>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-4">
                                        <Avatar>
                                            <AvatarFallback>{househelp.displayName.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            {househelp.displayName}
                                            <p className="text-sm font-normal text-muted-foreground">{househelp.email}</p>
                                        </div>
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
