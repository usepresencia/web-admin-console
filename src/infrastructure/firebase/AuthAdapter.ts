export interface AuthAdapter {
  verifyToken(token: string): Promise<{ uid: string; email?: string } | null>;
}

export class FirebaseAuthAdapter implements AuthAdapter {
  async verifyToken(_token: string): Promise<{ uid: string; email?: string } | null> {
    // TODO: implement when auth is enabled
    // const decoded = await getAuth().verifyIdToken(token);
    // return { uid: decoded.uid, email: decoded.email };
    return { uid: "stub-uid" };
  }
}
