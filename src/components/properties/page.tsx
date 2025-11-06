'use client';

import { useState } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Building, Home, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import ImageUploadCard from '@/components/image-upload-card';
import { deleteDoc, doc } from 'firebase/firestore';
import { useRole } from '@/hooks/use-role';
import AppLayout from '@/components/app-layout';
import { useUser } from '@/hooks/use-user';

// --- Types ---
type Property = {
  id: string;
  name: string;
  userId: string;
};

type Room = {
  id: string;
  name: string;
  propertyId: string;
  userId: string;
};

// --- Main Component ---
export default function PropertiesPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const { role } = useRole();

  const propertiesQuery = useMemoFirebase(
    () => (firestore && user ? query(collection(firestore, 'properties')) : null),
    [firestore, user]
  );
  const { data: properties, isLoading: isLoadingProperties } = useCollection<Property>(propertiesQuery);

  if (isLoadingProperties) {
    return (
      <AppLayout>
        <div className="p-8">
          <Loader2 className="animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Properties</h1>
          {role === 'supervisor' && <AddPropertyDialog />}
        </div>

        {properties && properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((prop, index) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                onSelect={() => setSelectedProperty(prop)}
                isSelected={selectedProperty?.id === prop.id}
                animationDelay={index * 100}
              />
            ))}
          </div>
        ) : (
          <Card className="text-center py-12 animate-fade-in-up">
            <CardContent>
              <Building className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">No properties found. {role === 'supervisor' && 'Add one to get started.'}</p>
            </CardContent>
          </Card>
        )}

        {selectedProperty && <RoomsSection property={selectedProperty} />}
      </div>
    </AppLayout>
  );
}

// --- Sub-components ---

function PropertyCard({ property, onSelect, isSelected, animationDelay }: { property: Property; onSelect: () => void; isSelected: boolean; animationDelay: number }) {
  return (
    <Card
      onClick={onSelect}
      className={`cursor-pointer transition-all animate-fade-in-up ${isSelected ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
      style={{ animationDelay: `${animationDelay}ms`}}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="text-primary" />
          {property.name}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

function RoomsSection({ property }: { property: Property }) {
  const { firestore } = useFirebase();
  const { role } = useRole();

  const roomsQuery = useMemoFirebase(
    () =>
      firestore
        ? query(collection(firestore, 'properties', property.id, 'rooms'))
        : null,
    [firestore, property.id]
  );
  const { data: rooms, isLoading: isLoadingRooms } = useCollection<Room>(roomsQuery);

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Rooms in {property.name}</h2>
        {role === 'supervisor' && <AddRoomDialog property={property} />}
      </div>

      {isLoadingRooms ? (
        <Loader2 className="animate-spin" />
      ) : rooms && rooms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {rooms.map((room, index) => (
            <RoomCard key={room.id} room={room} propertyName={property.name} animationDelay={index * 100} />
          ))}
        </div>
      ) : (
        <Card className="text-center py-12 animate-fade-in-up">
          <CardContent>
            <Home className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">No rooms found in this property. Add a room to start an inspection.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function RoomCard({ room, propertyName, animationDelay }: { room: Room, propertyName: string, animationDelay: number }) {
    const { firestore } = useFirebase();
    const { role } = useRole();
    const { toast } = useToast();

    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!firestore) return;
        if (!confirm('Are you sure you want to delete this room?')) return;
        
        try {
            await deleteDoc(doc(firestore, 'properties', room.propertyId, 'rooms', room.id));
            toast({ title: "Room Deleted", description: `Room "${room.name}" has been deleted.` });
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "Failed to delete room." });
        }
    };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="cursor-pointer hover:shadow-lg transition-shadow animate-fade-in-up" style={{ animationDelay: `${animationDelay}ms`}}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <Home className="text-secondary-foreground" />
                    {room.name}
                </div>
                {role === 'supervisor' && (
                  <Button variant="ghost" size="icon" onClick={handleDelete} className="text-muted-foreground hover:text-destructive h-6 w-6">
                      <Trash2 className="h-4 w-4" />
                  </Button>
                )}
            </CardTitle>
          </CardHeader>
        </Card>
      </DialogTrigger>
      <DialogContent className="max-w-2xl p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>New Inspection for {room.name}</DialogTitle>
          <DialogDescription>Upload an image and provide a checklist to start an analysis.</DialogDescription>
        </DialogHeader>
        <ImageUploadCard room={room} propertyName={propertyName}/>
      </DialogContent>
    </Dialog>
  );
}

function AddPropertyDialog() {
  const [propertyName, setPropertyName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!propertyName.trim() || !firestore || !user) {
      toast({ variant: 'destructive', title: 'Property name is required.' });
      return;
    }
    setIsSubmitting(true);
    try {
      const propertiesCol = collection(firestore, 'properties');
      await addDocumentNonBlocking(propertiesCol, {
        name: propertyName,
        userId: user.uid,
      });
      toast({ title: 'Property Added', description: `${propertyName} has been added.` });
      setPropertyName('');
      setIsOpen(false);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to add property.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Property
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a New Property</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <Input
            placeholder="e.g., Downtown Hotel"
            value={propertyName}
            onChange={(e) => setPropertyName(e.target.value)}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Property
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddRoomDialog({ property }: { property: Property }) {
  const [roomName, setRoomName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!roomName.trim() || !firestore || !user) {
      toast({ variant: 'destructive', title: 'Room name is required.' });
      return;
    }
    setIsSubmitting(true);
    try {
      const roomsCol = collection(firestore, 'properties', property.id, 'rooms');
      await addDocumentNonBlocking(roomsCol, {
        name: roomName,
        propertyId: property.id,
        userId: user.uid,
      });
      toast({ title: 'Room Added', description: `${roomName} has been added to ${property.name}.` });
      setRoomName('');
      setIsOpen(false);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to add room.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">
          <PlusCircle className="mr-2 h-4 w-4" /> Add Room
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a New Room to {property.name}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <Input placeholder="e.g., Room 101, Lobby" value={roomName} onChange={(e) => setRoomName(e.target.value)} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Room
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
