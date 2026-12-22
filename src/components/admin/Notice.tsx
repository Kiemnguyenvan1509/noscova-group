export function Notice({ type = "ok", children }: { type?: "ok" | "warn" | "error"; children: React.ReactNode }) {
  const cls = type === "ok" ? "bg-admin-success-soft text-admin-success" : type === "warn" ? "bg-admin-warning-soft text-admin-warning" : "bg-admin-danger-soft text-admin-danger";
  return <p role="status" className={`mb-5 rounded-admin px-4 py-3 text-[15px] font-medium ${cls}`}>{children}</p>;
}
