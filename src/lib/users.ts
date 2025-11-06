export type LocalUser = {
    id: string;
    uid: string;
    displayName: string;
    email: string;
    password?: string;
    role: 'househelp' | 'supervisor' | 'unknown';
};

export const localUsers: LocalUser[] = [
    {
        id: '1',
        uid: 'user-sarvesh-123',
        displayName: 'Sarvesh Kumar Dwivedi',
        email: 'sarvesh123@yopmail.com',
        password: 'pass@123',
        role: 'househelp',
    },
    {
        id: '2',
        uid: 'user-prince-123',
        displayName: 'Prince Gupta',
        email: 'prince123@yopmail.com',
        password: 'Pass@123',
        role: 'househelp',
    },
    {
        id: '3',
        uid: 'user-lalit-123',
        displayName: 'Lalit Haryani',
        email: 'lalit123@yopmail.com',
        password: 'pass@123',
        role: 'supervisor',
    }
];
