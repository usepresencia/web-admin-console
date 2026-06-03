import type { ClientRepository } from "@/api/domain/client/ClientRepository";
import type { UserRepository } from "@/api/domain/user/UserRepository";
import type { CouponRepository } from "@/api/domain/coupon/CouponRepository";
import type { LogRepository } from "@/api/domain/log/LogRepository";
import { ClientRepositoryImpl } from "./ClientRepositoryImpl";
import { UserRepositoryImpl } from "./UserRepositoryImpl";
import { CouponRepositoryImpl } from "./CouponRepositoryImpl";
import { LogRepositoryImpl } from "./LogRepositoryImpl";

export const RepositoryFactory = {
  clients: (): ClientRepository => new ClientRepositoryImpl(),
  users: (): UserRepository => new UserRepositoryImpl(),
  coupons: (): CouponRepository => new CouponRepositoryImpl(),
  logs: (): LogRepository => new LogRepositoryImpl(),
};
