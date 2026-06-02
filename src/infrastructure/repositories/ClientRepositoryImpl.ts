import { adminDb } from "@/infrastructure/firebase/firebaseAdmin";
import type { ClientRepository } from "@/domain/client/ClientRepository";
import type { Client } from "@/domain/client/Client";

export class ClientRepositoryImpl implements ClientRepository {
  async findAll(): Promise<Client[]> {
    const snap = await adminDb.collection("clients").get();
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Client));
  }

  async findById(id: string): Promise<Client | null> {
    const doc = await adminDb.collection("clients").doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as Client;
  }

  async updateStatus(id: string, status: Client["status"]): Promise<void> {
    await adminDb.collection("clients").doc(id).update({ status });
  }
}
