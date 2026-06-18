function UsersTable({
  users,
  onDelete,
  onToggle,
  onBalance,
}: {
  users: UserRow[]
  onDelete: (id: string) => void
  onToggle: (u: UserRow) => void
  onBalance: (u: UserRow) => void
}) {
  return (
    <Table headers={["Retailer ID", "Name", "Email", "Mobile", "Balance", "Status", "Join Date", "Action"]}>
      {users.map((u) => (
        <tr key={u.id} className="text-slate-700">
          <td className="px-4 py-3 font-mono text-xs">{u.retailer_id || "-"}</td>
          <td className="px-4 py-3 font-medium">{u.name || "-"}</td>
          <td className="px-4 py-3">{u.email || "-"}</td>
          <td className="px-4 py-3">{u.mobile || "-"}</td>
          <td className="px-4 py-3">₹{Number(u.balance ?? 0).toLocaleString("en-IN")}</td>
          <td className="px-4 py-3">
            <StatusPill text={u.status || "Active"} ok={u.status === "Active"} />
          </td>
          <td className="px-4 py-3 text-xs text-slate-500">
            {u.created_at ? new Date(u.created_at).toLocaleDateString("en-IN") : "-"}
          </td>
          <td className="px-4 py-3">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => onBalance(u)} className="rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                Balance
              </button>
              <button onClick={() => onToggle(u)} className="rounded bg-amber-500 px-2 py-1 text-xs font-bold text-white">
                {u.status === "Blocked" ? "Unblock" : "Block"}
              </button>
              <button onClick={() => onDelete(u.id)} className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </td>
        </tr>
      ))}
    </Table>
  )
}
