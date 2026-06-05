import { AuthProvider } from '@/lib/auth/AuthContext';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function AdminGroupLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (!session) redirect('/unauthorized');

    return <AuthProvider session={session}>{children}</AuthProvider>;
}
