'use client';
import { Wind, PanelLeft, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { useSidebar } from './ui/sidebar';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import Image from "next/image";


export default function Header() {
    const { toggleSidebar } = useSidebar();
    const router = useRouter();
    const { logout } = useUser();

    const handleLogout = async () => {
        logout();
        toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
        router.push('/login');
    }

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 border-b bg-background/95 backdrop-blur shrink-0 md:px-6">
      <div className="flex items-center gap-2">
         <Button variant="ghost" size="icon" className="md:hidden" onClick={toggleSidebar}>
            <PanelLeft />
            <span className="sr-only">Toggle Sidebar</span>
        </Button>
        <div className="flex items-center gap-2 text-lg font-semibold md:text-xl font-headline">
          <Image
                  src="/logo.png"
                  alt="App Logo"
                  width={78}  // adjust size as needed
                  height={78}
                />
          <h1>RedInspect</h1>
        </div>
      </div>
      <Button variant="ghost" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
      </Button>
    </header>
  );
}
