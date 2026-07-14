export async function sendPasswordResetEmail(apiKey: string, email: string): Promise<void> {
    const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${apiKey}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
        },
    );
    if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(
            `sendPasswordResetEmail failed (${response.status}): ${body.slice(0, 300)}`,
        );
    }
}
