export const dynamic = "force-dynamic";

import { AdminLayout } from "@/lib/_components/AdminLayout";
import { getUsers } from "@/app/actions/users";
import { UsersManager } from "./_components/UsersManager";

export default async function UsersPage() {
  const users = await getUsers();
  return (
    <AdminLayout title="Usuários">
      <UsersManager initialUsers={users} />
    </AdminLayout>
  );
}
