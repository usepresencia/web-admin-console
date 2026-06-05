"use client";

import { useState, useTransition } from "react";
import { MoreVertical, UserPlus } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
} from "@/lib/_components/ui/dropdown-menu";
import { Button } from "@/lib/_components/ui/button";
import { DataTable, type DataTableColumn } from "@/lib/_components/ui/data-table";
import { ClientStatusBadge } from "./ClientStatusBadge";
import { NewClientModal } from "./NewClientModal";
import { updateClientStatus } from "@/actions/clients";
import type { ClientViewModel } from "@/api/presentation/client/ClientViewModel";
import type { Client } from "@/api/domain/client/Client";

const activationMonths = [1, 3, 6, 12];

function formatPhoneDisplay(e164: string): string {
  const digits = e164.replace(/\D/g, "").replace(/^55/, "");
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return e164;
}

export function ClientsTable({ clients: initialClients }: { clients: ClientViewModel[] }) {
  const [clients, setClients] = useState(initialClients);
  const [modalOpen, setModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const columns: DataTableColumn<ClientViewModel>[] = [
    {
      key: "name",
      header: "Nome",
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="size-8 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
            {row.initials}
          </div>
          <span className="text-sm font-medium text-foreground">{row.name}</span>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      sortable: true,
      render: (value) => <span className="text-sm text-muted-foreground">{String(value)}</span>,
    },
    {
      key: "phone",
      header: "Telefone",
      render: (value) => <span className="text-sm text-muted-foreground">{formatPhoneDisplay(String(value))}</span>,
    },
    {
      key: "plan",
      header: "Plano",
      sortable: true,
      render: (value) => <span className="text-xs font-medium text-foreground">{String(value)}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      className: "text-center",
      render: (_, row) => <ClientStatusBadge status={row.status} label={row.statusLabel} />,
    },
    {
      key: "id",
      header: "",
      width: "48px",
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1 text-muted-foreground hover:text-foreground rounded" disabled={isPending}>
              <MoreVertical className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Ativar</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {activationMonths.map((m) => (
                  <DropdownMenuItem
                    key={m}
                    onSelect={() => startTransition(() => updateClientStatus(row.id, "active" as Client["status"]))}
                  >
                    {m} {m === 1 ? "mês" : "meses"}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem onSelect={() => startTransition(() => updateClientStatus(row.id, "inactive"))}>
              Desativar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <DataTable
        data={clients}
        columns={columns}
        searchable
        searchPlaceholder="Buscar clientes..."
        emptyMessage="Nenhum cliente encontrado"
        headerAction={
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <UserPlus className="size-4 mr-1.5" /> Novo Cliente
          </Button>
        }
      />

      <NewClientModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onCreated={(client) => setClients((prev) => [client, ...prev])}
      />
    </>
  );
}
