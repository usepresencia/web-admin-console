import { getAdminDb } from "@/api/infrastructure/firebase/firebaseAdmin";
import type { LogRepository } from "@/api/domain/log/LogRepository";
import type { Log } from "@/api/domain/log/Log";

export class LogRepositoryImpl implements LogRepository {
  async findAll(limit = 50): Promise<Log[]> {
    const snap = await getAdminDb()
      .collection("logs")
      .orderBy("timestamp", "desc")
      .limit(limit)
      .get();
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Log));
  }
}
