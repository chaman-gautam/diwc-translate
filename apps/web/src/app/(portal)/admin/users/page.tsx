"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  Mail,
  CalendarDays,
} from "lucide-react";

import { apiRequest, ApiError } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";

type AdminUser = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  date_joined: string;
  last_login: string | null;
};

type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

type AdminCheckResponse = {
  status: string;
  message: string;
  admin: string;
};

const PAGE_SIZE = 20;

function formatDate(value: string | null) {
  if (!value) return "Never";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return "You do not have permission to access User Management.";
    }

    if (error.status === 401) {
      return "Your session has expired. Please log in again.";
    }
  }

  return "Unable to load users. Please try again.";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adminName, setAdminName] = useState("");

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const loadUsers = useCallback(async () => {
    // setLoading(true);
    // setError("");

    try {
      const response = await apiRequest<PaginatedResponse<AdminUser>>(
        "admin/users/",
        {
          params: {
            page: String(page),
            search: search.trim(),
            ...(statusFilter !== "all" ? { status: statusFilter } : {}),
          },
        },
      );

      setUsers(response.results);
      setCount(response.count);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    let cancelled = false;

    async function verifyAdmin() {
      try {
        const response = await apiRequest<AdminCheckResponse>("admin/check/");

        if (!cancelled) {
          setAdminName(response.admin);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
          setLoading(false);
        }
      }
    }

    verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchUsers() {
      try {
        await Promise.resolve();

        if (!cancelled) {
          await loadUsers();
        }
      } catch {
        // Errors are handled inside loadUsers.
      }
    }

    void fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [loadUsers]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(1);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [search, statusFilter]);

  const activeCount = useMemo(
    () => users.filter((user) => user.is_active).length,
    [users],
  );

  const inactiveCount = users.length - activeCount;

  async function toggleUserStatus(user: AdminUser) {
    const action = user.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.username}?`,
    );

    if (!confirmed) return;

    setUpdatingUserId(user.id);
    setNotice("");
    setError("");

    try {
      await apiRequest<AdminUser>(`admin/users/${user.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_active: !user.is_active,
        }),
      });

      setNotice(`${user.username} has been ${action}d successfully.`);

      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingUserId(null);
    }
  }

  const columns: DataTableColumn<AdminUser>[] = [
    {
      key: "user",
      header: "User",
      accessor: (user) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
            {(user.first_name?.[0] || user.username[0] || "U").toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="font-medium text-foreground">
              {user.first_name || user.last_name
                ? `${user.first_name} ${user.last_name}`.trim()
                : user.username}
            </p>
            <p className="text-xs text-muted-text">@{user.username}</p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      accessor: (user) => (
        <span className="inline-flex items-center gap-2 text-secondary-text">
          <Mail className="h-4 w-4 shrink-0 text-muted-text" />
          {user.email || "No email"}
        </span>
      ),
    },
    {
      key: "joined",
      header: "Joined",
      accessor: (user) => (
        <span className="inline-flex items-center gap-2 text-secondary-text">
          <CalendarDays className="h-4 w-4 text-muted-text" />
          {formatDate(user.date_joined)}
        </span>
      ),
    },
    {
      key: "last_login",
      header: "Last login",
      accessor: (user) => (
        <span className="text-secondary-text">
          {formatDate(user.last_login)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      accessor: (user) => (
        <Badge variant={user.is_active ? "success" : "danger"} dot>
          {user.is_active ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      accessor: (user) => (
        <Button
          size="sm"
          variant={user.is_active ? "danger" : "outline"}
          loading={updatingUserId === user.id}
          disabled={updatingUserId !== null}
          onClick={(event) => {
            event.stopPropagation();
            void toggleUserStatus(user);
          }}
        >
          {user.is_active ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="User Management"
        description="Manage registered individual accounts, monitor account status, and control access."
        action={
          <Button
            variant="outline"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => void loadUsers()}
            loading={loading}
          >
            Refresh
          </Button>
        }
      />

      {adminName && (
        <p className="text-xs text-muted-text">
          Administrator session:{" "}
          <span className="font-medium text-foreground">{adminName}</span>
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/20 bg-danger-bg px-4 py-3 text-sm text-danger-text"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-success/20 bg-success-bg px-4 py-3 text-sm text-success-text"
        >
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card padding="lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-text">Total registered users</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">
                {count}
              </p>
            </div>
            <div className="rounded-xl bg-brand/10 p-3 text-brand">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-text">Active on this page</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">
                {activeCount}
              </p>
            </div>
            <div className="rounded-xl bg-success-bg p-3 text-success-text">
              <UserCheck className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-text">Inactive on this page</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">
                {inactiveCount}
              </p>
            </div>
            <div className="rounded-xl bg-danger-bg p-3 text-danger-text">
              <UserX className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Registered accounts
            </h2>
            <p className="mt-1 text-sm text-muted-text">
              Search and manage individual user accounts.
            </p>
          </div>

          <div className="grid w-full gap-3 sm:grid-cols-[minmax(220px,1fr)_180px] lg:max-w-xl">
            <Input
              placeholder="Search name, username or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />

            <Select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={users}
          getRowId={(user) => user.id}
          loading={loading}
          emptyMessage="No registered users match your search."
        />

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-text">
            Showing {users.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
            {"–"}
            {Math.min(page * PAGE_SIZE, count)} of {count} users
          </p>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </Card>
    </div>
  );
}
