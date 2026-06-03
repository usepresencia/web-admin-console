"use client";

import { useState, useTransition } from "react";
import { UserPlus, Trash2, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/lib/_components/ui/card";
import { Button } from "@/lib/_components/ui/button";
import { Input } from "@/lib/_components/ui/input";
import { Label } from "@/lib/_components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/lib/_components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/lib/_components/ui/table";
import { Badge } from "@/lib/_components/ui/badge";
import { createUser, deleteUser } from "@/actions/users";
import type { UserViewModel } from "@/api/presentation/user/UserViewModel";
import type { UserRole } from "@/api/domain/user/User";

const roleBadgeStyle: Record<string, string> = {
  Admin: "bg-primary/20 text-primary border-primary/30",
  Suporte: "bg-info/20 text-info border-info/30",
  Billing: "bg-warning/20 text-warning border-warning/30",
};

export function UsersManager({ initialUsers }: { initialUsers: UserViewModel[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !role) return;
    startTransition(async () => {
      const newUser = await createUser({ name: name.trim(), email: email.trim(), role: role as UserRole });
      setUsers((prev) => [newUser, ...prev]);
      setName(""); setEmail(""); setRole("");
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-primary" /> Cadastrar Usuário
          </CardTitle>
          <CardDescription>Adicione um novo usuário ao sistema.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input id="name" placeholder="Nome completo" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
            </div>
            <div className="space-y-2">
              <Label>Cargo</Label>
              <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                <SelectTrigger><SelectValue placeholder="Selecione o cargo" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Suporte">Suporte</SelectItem>
                  <SelectItem value="Billing">Billing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={isPending} className="w-full">
              <UserPlus className="h-4 w-4 mr-1" /> Cadastrar
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" /> Usuários Cadastrados
            <Badge variant="secondary" className="ml-auto text-xs">{users.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead>Nome</TableHead><TableHead>E-mail</TableHead>
                <TableHead>Cargo</TableHead><TableHead>Data</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} className="border-border/30">
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${roleBadgeStyle[user.role] ?? ""}`}>
                      {user.role}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{user.createdAt}</TableCell>
                  <TableCell>
                    <button disabled={isPending} onClick={() => handleDelete(user.id)}
                      className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum usuário cadastrado.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
