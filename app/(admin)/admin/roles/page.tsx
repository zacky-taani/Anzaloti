"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound, Plus, RefreshCw, Save, Trash2, Users } from "lucide-react";

type Permission = { key: string; label: string; group: string };
type StaffRole = { id: string; name: string; permissions: string[] };
type Staff = { id: string; email: string; name: string | null; isActive: boolean; platformStaffRoleId: string | null };

export default function PlatformRolesPage() {
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRoleId, setStaffRoleId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/roles", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to load platform staff roles.");
      setRoles(data.roles);
      setStaff(data.staff);
      setPermissions(data.availablePermissions);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Unable to load platform staff roles." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function startEdit(role: StaffRole) {
    setEditingId(role.id);
    setName(role.name);
    setSelected(role.permissions);
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setSelected([]);
  }

  async function saveRole() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/roles", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(editingId ? { id: editingId } : {}), name, permissions: selected }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to save role.");
      setMessage({ type: "success", text: editingId ? "Role updated." : "Role created." });
      resetForm();
      await load();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Unable to save role." });
    } finally {
      setBusy(false);
    }
  }

  async function deleteRole(roleId: string) {
    if (!window.confirm("Delete this role? Roles assigned to staff cannot be deleted.")) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/roles", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: roleId }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to delete role.");
      setMessage({ type: "success", text: "Role deleted." });
      if (editingId === roleId) resetForm();
      await load();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Unable to delete role." });
    } finally {
      setBusy(false);
    }
  }

  async function assignRole() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/roles/assign", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: staffEmail, roleId: staffRoleId || null }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to update staff assignment.");
      setMessage({ type: "success", text: "System Staff assignment updated. They must sign in again for the role change to take effect." });
      setStaffEmail("");
      setStaffRoleId("");
      await load();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Unable to update staff assignment." });
    } finally {
      setBusy(false);
    }
  }

  const permissionGroups = [...new Set(permissions.map((permission) => permission.group))];

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-[#171717] dark:text-white"><KeyRound aria-hidden="true" className="h-[24px] w-[24px] text-[var(--icon-primary)]" /> Platform Staff Roles</h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9A9FA5]">Define least-privilege permissions and assign active accounts to System Staff roles.</p>
        </div>
        <button onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white px-3 py-2 text-sm font-bold"><RefreshCw aria-hidden="true" className={`h-[16px] w-[16px] ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} /> Refresh</button>
      </header>
      {message && <div role="status" className={`rounded-xl border p-3 text-sm ${message.type === "success" ? "border-[#34BF87]/30 dark:border-[#34BF87]/40 bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] text-[#34BF87] dark:text-[#34BF87]" : "border-[#FF4747]/30 dark:border-[#FF4747]/40 bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] text-[#FF4747] dark:text-[#FF4747]"}`}>{message.text}</div>}

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <section className="space-y-4 rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] p-5">
          <h2 className="text-lg font-black text-[#171717] dark:text-white">{editingId ? "Edit platform role" : "Create platform role"}</h2>
          <label className="block text-sm font-bold text-[#171717] dark:text-white">Role name
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} className="mt-1 w-full rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white px-3 py-2.5 outline-none focus:border-[#03045E]" placeholder="e.g. Logistics Dispatcher" />
          </label>
          <div className="space-y-4">
            {permissionGroups.map((group) => (
              <fieldset key={group} className="rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] p-3">
                <legend className="px-1 text-sm font-black text-[#171717] dark:text-white">{group}</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {permissions.filter((permission) => permission.group === group).map((permission) => (
                    <label key={permission.key} className="flex items-start gap-2 text-sm text-[#171717] dark:text-white cursor-pointer">
                      <input type="checkbox" checked={selected.includes(permission.key)} onChange={() => setSelected((current) => current.includes(permission.key) ? current.filter((key) => key !== permission.key) : [...current, permission.key])} className="accent-[#03045E] mt-1" />
                      {permission.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => void saveRole()} disabled={busy || name.trim().length < 2 || selected.length === 0} className="inline-flex items-center gap-2 rounded-xl bg-[#03045E] hover:bg-[#020344] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Save aria-hidden="true" className="h-[16px] w-[16px]" /> {editingId ? "Save changes" : "Create role"}</button>
            {editingId && <button onClick={resetForm} className="rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] px-4 py-2.5 text-sm font-bold text-[#6B7280] dark:text-[#9A9FA5]">Cancel</button>}
          </div>
        </section>

        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] p-5">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#171717] dark:text-white"><Users aria-hidden="true" className="h-[20px] w-[20px] text-[var(--icon-primary)]" /> Assign System Staff</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">The account must already exist, be active, and not be a Shop Owner, Shop Staff, Courier, or System Admin.</p>
            <label className="block text-sm font-bold text-[#171717] dark:text-white">Account email
              <input type="email" value={staffEmail} onChange={(event) => setStaffEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white px-3 py-2.5 outline-none focus:border-[#03045E]" placeholder="staff@anzaloti.com" />
            </label>
            <label className="block text-sm font-bold text-[#171717] dark:text-white">Platform role (blank removes staff access)
              <select value={staffRoleId} onChange={(event) => setStaffRoleId(event.target.value)} className="mt-1 w-full rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white px-3 py-2.5 outline-none focus:border-[#03045E]">
                <option value="">Remove System Staff access</option>
                {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
              </select>
            </label>
            <button onClick={() => void assignRole()} disabled={busy || !staffEmail.includes("@") || Boolean(staffRoleId && !roles.some((role) => role.id === staffRoleId))} className="inline-flex items-center gap-2 rounded-xl bg-[#03045E] hover:bg-[#020344] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Plus aria-hidden="true" className="h-[16px] w-[16px]" /> Update assignment</button>
            <div className="divide-y divide-[#CCCBD0] dark:divide-[#3D3D3D]">
              {staff.map((member) => (
                <div key={member.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div><p className="font-bold text-[#171717] dark:text-white">{member.name || member.email}</p><p className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">{member.email} · {member.isActive ? "Active" : "Suspended"}</p></div>
                  <span className="rounded-full bg-[#EFF4FF] dark:bg-[#03045E]/15 px-2.5 py-1 text-xs font-bold text-[#03045E]">{roles.find((role) => role.id === member.platformStaffRoleId)?.name || "No role"}</span>
                </div>
              ))}
              {!staff.length && <p className="py-3 text-sm text-[#6B7280] dark:text-[#9A9FA5]">No System Staff assignments.</p>}
            </div>
          </section>
          <section className="space-y-3 rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] p-5">
            <h2 className="text-lg font-black text-[#171717] dark:text-white">Existing roles ({roles.length})</h2>
            {loading ? <p className="text-sm text-[#6B7280] dark:text-[#9A9FA5]">Loading...</p> : roles.map((role) => (
              <article key={role.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1E1E1E] p-3 border border-[#CCCBD0] dark:border-[#3D3D3D]">
                <div><h3 className="font-bold text-[#171717] dark:text-white">{role.name}</h3><p className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">{role.permissions.length} permission(s) · {staff.filter((member) => member.platformStaffRoleId === role.id).length} assigned</p></div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(role)} className="rounded-lg border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] text-[#171717] dark:text-white px-3 py-1.5 text-xs font-bold">Edit</button>
                  <button onClick={() => void deleteRole(role.id)} disabled={busy || staff.some((member) => member.platformStaffRoleId === role.id)} aria-label={`Delete ${role.name}`} className="rounded-lg border border-[#FF4747]/30 dark:border-[#FF4747]/40 bg-white dark:bg-[#242424] p-2 text-[#FF4747] dark:text-[#FF4747] disabled:opacity-40"><Trash2 aria-hidden="true" className="h-[16px] w-[16px]" /></button>
                </div>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
