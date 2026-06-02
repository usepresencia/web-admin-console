import type { UserRepository } from "@/domain/user/UserRepository";

export class DeleteUserUseCase {
  constructor(private readonly repo: UserRepository) {}

  async execute(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
