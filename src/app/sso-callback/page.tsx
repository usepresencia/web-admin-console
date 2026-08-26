'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

// web-presencia manda o token no fragmento da URL (#token=...), não na query
// string: o navegador nunca envia o fragmento ao servidor, então o ID token
// do Firebase não vaza pra logs de acesso nem trafega entre domínios. Essa
// página lê o fragmento no cliente, apaga ele da barra de endereço, e troca
// o token pela sessão via POST /api/auth/callback.
export default function SsoCallbackPage() {
    const router = useRouter();
    const ranRef = useRef(false);

    useEffect(() => {
        if (ranRef.current) return;
        ranRef.current = true;

        const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
        window.history.replaceState(null, '', window.location.pathname);

        if (!token) {
            router.replace('/unauthorized');
            return;
        }

        fetch('/api/auth/callback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token }),
        })
            .then(response => {
                if (!response.ok) throw new Error('INVALID_TOKEN');
                router.replace('/');
            })
            .catch(() => {
                router.replace('/unauthorized');
            });
    }, [router]);

    return null;
}
