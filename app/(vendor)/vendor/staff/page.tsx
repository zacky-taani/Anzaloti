"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Shield,
  Building2,
  Mail,
  Phone,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Layers,
} from "lucide-react";

interface StaffMember {
  id: string;
  userId: string;
  shopId: string;
  branchIds: string[];
  isActive: boolean;
  createdAt: string;
  user: {
    id: string;
    name?: string;
    email: string;
    phone?: string;
    isActive: boolean;
  };
  customRole?: {
    id: string;
    name: string;
    permissions: string[];
  };
  assignedBranches?: {
    id: string;
    name: string;
    branchCode: string;
  }[];
}

interface CustomRole {
  id: string;
  name: string;
  permissions: string[];
}

interface Branch {
  id: string;
  name: string;
  branchCode: string;
}

export default function VendorStaffPage() {
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [roles, setRoles] = useState<CustomRole[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [availablePermissions, setAvailablePermissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Assign Staff Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>([]);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [assignSuccess, setAssignSuccess] = useState<string | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);

  // Create Role Modal
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleName, setRoleName] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [roleSuccess, setRoleSuccess] = useState<string | null>(null);
  const [isCreatingRole, setIsCreatingRole] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [staffRes, rolesRes, branchesRes] = await Promise.all([
        fetch("/api/vendor/staff"),
        fetch("/api/vendor/staff/roles"),
        fetch("/api/vendor/branches"),
      ]);

      const staffData = await staffRes.json();
      const rolesData = await rolesRes.json();
      const branchesData = await branchesRes.json();

      if (staffData.success) setStaffList(staffData.staff || []);
      if (rolesData.success) {
        setRoles(rolesData.roles || []);
        setTemplates(rolesData.templates || []);
        setAvailablePermissions(rolesData.availablePermissions || []);
      }
      if (branchesData.success) setBranches(branchesData.branches || []);
    } catch (err) {
      console.error("Failed to load staff data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenAssignModal = () => {
    setStaffEmail("");
    setStaffName("");
    setStaffPhone("+252 61 ");
    setSelectedRoleId(roles[0]?.id || "");
    setSelectedBranchIds(branches.map((b) => b.id)); // default all branches
    setAssignError(null);
    setAssignSuccess(null);
    setIsAssignModalOpen(true);
  };

  const handleOpenRoleModal = () => {
    setEditingRoleId(null);
    setRoleName("");
    setSelectedPermissions([]);
    setRoleError(null);
    setRoleSuccess(null);
    setIsRoleModalOpen(true);
  };

  const handleEditRole = (role: CustomRole) => {
    setEditingRoleId(role.id);
    setRoleName(role.name);
    setSelectedPermissions(role.permissions);
    setRoleError(null);
    setRoleSuccess(null);
    setIsRoleModalOpen(true);
  };

  const applyTemplate = (t: any) => {
    setRoleName(t.name);
    setSelectedPermissions(t.permissions);
  };

  const togglePermission = (permKey: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permKey) ? prev.filter((p) => p !== permKey) : [...prev, permKey]
    );
  };

  const toggleBranchSelection = (branchId: string) => {
    setSelectedBranchIds((prev) =>
      prev.includes(branchId) ? prev.filter((b) => b !== branchId) : [...prev, branchId]
    );
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedBranchIds.length === 0) {
      setAssignError("Fadlan u door ugu yaraan hal laan / Select at least one branch for this staff member");
      return;
    }

    setIsAssigning(true);
    setAssignError(null);
    setAssignSuccess(null);

    try {
      const res = await fetch("/api/vendor/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: staffEmail,
          name: staffName,
          phone: staffPhone || undefined,
          customRoleId: selectedRoleId || undefined,
          branchIds: selectedBranchIds,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        setAssignError(data.error || "Failed to assign staff");
        return;
      }

      setAssignSuccess(data.message);
      await loadData();
      setTimeout(() => setIsAssignModalOpen(false), 900);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error assigning staff";
      setAssignError(msg);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPermissions.length === 0) {
      setRoleError("Dooro ugu yaraan hal ogolaansho / Select at least one permission");
      return;
    }

    setIsCreatingRole(true);
    setRoleError(null);
    setRoleSuccess(null);

    try {
      const res = await fetch("/api/vendor/staff/roles", {
        method: editingRoleId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingRoleId ? { roleId: editingRoleId } : {}),
          name: roleName,
          permissions: selectedPermissions,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        setRoleError(data.error || "Failed to create role");
        return;
      }

      setRoleSuccess(data.message);
      await loadData();
      setTimeout(() => setIsRoleModalOpen(false), 900);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving role";
      setRoleError(msg);
    } finally {
      setIsCreatingRole(false);
    }
  };

  const handleDeleteRole = async (role: CustomRole) => {
    if (!confirm(`Delete the "${role.name}" role?`)) return;
    try {
      const response = await fetch("/api/vendor/staff/roles", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleId: role.id }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Failed to delete role.");
      await loadData();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to delete role.");
    }
  };

  const handleRevoke = async (staffId: string) => {
    if (!confirm("Are you sure you want to revoke this staff member's access?")) return;
    try {
      const res = await fetch(`/api/vendor/staff/${staffId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await loadData();
      } else {
        alert(data.error || "Failed to revoke access");
      }
    } catch (err) {
      console.error("Revoke error:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171717] dark:text-white tracking-tight">
            Staff & Custom Roles (2-Tier RBAC)
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9A9FA5] mt-1">
            Assign store employees to specific branches with granular permissions (Order Pickers, Branch Managers).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white transition shadow-xs"
            title="Refresh"
          >
            <RefreshCw aria-hidden="true" className={`w-[16px] h-[16px] ${isLoading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          </button>
          <button
            onClick={handleOpenRoleModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-white dark:bg-[#242424] border border-[#CCCBD0] dark:border-[#3D3D3D] text-[#171717] dark:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D] transition shadow-xs"
          >
            <Shield aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
            <span>Create Role</span>
          </button>
          <button
            onClick={handleOpenAssignModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[#03045E] text-white hover:bg-[#020344] transition shadow-sm"
          >
            <Plus aria-hidden="true" className="w-[16px] h-[16px]" />
            <span>Assign Staff / Kudar Shaqaale</span>
          </button>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {roles.map((role) => (
          <article key={role.id} className="rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] bg-white dark:bg-[#242424] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-[#171717] dark:text-white">{role.name}</h2>
                <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9A9FA5]">{role.permissions.length} permissions</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEditRole(role)} className="rounded-lg border border-[#CCCBD0] dark:border-[#3D3D3D] px-3 py-1.5 text-xs font-bold text-[#171717] dark:text-white hover:bg-[#F4F5F7] dark:hover:bg-[#3D3D3D]">Edit</button>
                <button onClick={() => void handleDeleteRole(role)} className="rounded-lg border border-[#FF4747]/30 dark:border-[#FF4747]/40 px-3 py-1.5 text-xs font-bold text-[#FF4747] dark:text-[#FF4747] hover:bg-[rgba(255,71,71,0.12)] dark:hover:bg-[rgba(255,71,71,0.12)]">Delete</button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Staff Members Table */}
      <div className="bg-white dark:bg-[#242424] rounded-2xl border border-[#CCCBD0] dark:border-[#3D3D3D] overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#CCCBD0] dark:border-[#3D3D3D] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users aria-hidden="true" className="w-[20px] h-[20px] text-[var(--icon-primary)]" />
            <h3 className="font-extrabold text-sm text-[#171717] dark:text-white">Assigned Store Staff</h3>
            <span className="px-2 py-0.5 rounded-full bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF] text-[11px] font-bold">
              {staffList.length}
            </span>
          </div>
          <span className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">
            Branch Scoping Enforced Server-Side
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F5F7] dark:bg-[#1E1E1E] text-[#6B7280] dark:text-[#9A9FA5] font-bold uppercase tracking-wider border-b border-[#CCCBD0] dark:border-[#3D3D3D]">
              <tr>
                <th className="py-3.5 px-4">Staff Member</th>
                <th className="py-3.5 px-4">Role / Permissions</th>
                <th className="py-3.5 px-4">Scoped Branches</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CCCBD0] dark:divide-[#3D3D3D]">
              {staffList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#6B7280] dark:text-[#9A9FA5]">
                    No staff members assigned yet. Use the &quot;Assign Staff&quot; button to invite employees.
                  </td>
                </tr>
              ) : (
                staffList.map((member) => (
                  <tr key={member.id} className="hover:bg-[#F4F5F7] dark:hover:bg-[#1E1E1E]/50 transition">
                    <td className="py-4 px-4">
                      <div className="font-bold text-sm text-[#171717] dark:text-white">
                        {member.user.name || "Unnamed Staff"}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-[#6B7280] dark:text-[#9A9FA5] mt-0.5">
                        <Mail aria-hidden="true" className="w-[16px] h-[16px]" />
                        <span>{member.user.email}</span>
                        {member.user.phone && (
                          <>
                            <span>•</span>
                            <Phone aria-hidden="true" className="w-[16px] h-[16px]" />
                            <span>{member.user.phone}</span>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded-md bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF] font-bold border border-[#E1EAFF] dark:border-[#03045E]/30">
                        {member.customRole?.name || "Standard Staff"}
                      </span>
                      {member.customRole && (
                        <div className="text-[10px] text-[#6B7280] dark:text-[#9A9FA5] mt-1">
                          {member.customRole.permissions.length} permissions active
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {member.assignedBranches && member.assignedBranches.length > 0 ? (
                          member.assignedBranches.map((br) => (
                            <span
                              key={br.id}
                              className="px-2 py-0.5 rounded bg-[#F4F5F7] dark:bg-[#242424] text-[#171717] dark:text-white font-semibold text-[10px] border border-[#CCCBD0] dark:border-[#3D3D3D]"
                            >
                              {br.name} ({br.branchCode})
                            </span>
                          ))
                        ) : (
                          <span className="text-[#6B7280] italic">No branches scoped</span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          member.isActive
                            ? "bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] text-[#34BF87]"
                            : "bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] text-[#FF4747]"
                        }`}
                      >
                        {member.isActive ? "Active" : "Revoked"}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      {member.isActive && (
                        <button
                          onClick={() => handleRevoke(member.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#FF4747]/30 dark:border-[#FF4747]/40 text-[#FF4747] font-bold hover:bg-[rgba(255,71,71,0.12)] dark:hover:bg-[rgba(255,71,71,0.12)] transition"
                          title="Revoke staff access"
                        >
                          Revoke Access
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Staff Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#242424] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#CCCBD0] dark:border-[#3D3D3D]">
            <h3 className="text-xl font-black text-[#171717] dark:text-white">Assign Staff Member</h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mt-1">
              Invite an employee and configure their branch boundaries and permissions.
            </p>

            {assignError && (
              <div className="p-3 my-3 rounded-xl bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 text-[#FF4747] text-xs flex items-center gap-2">
                <AlertCircle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                <span>{assignError}</span>
              </div>
            )}

            {assignSuccess && (
              <div className="p-3 my-3 rounded-xl bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] border border-[#34BF87]/30 dark:border-[#34BF87]/40 text-[#34BF87] text-xs flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                <span>{assignSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAssignSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                  Full Name / Magaca *
                </label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="e.g. Hassan Nur"
                  className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="staff@example.com"
                    className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    type="text"
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    placeholder="+252 61 500 0000"
                    className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                  Custom Role / Doorka Shaqada
                </label>
                <select
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                  className="w-full h-10 px-3 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                >
                  <option value="">Default Staff (Standard)</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.permissions.length} perms)
                    </option>
                  ))}
                </select>
              </div>

              {/* Multi-Branch Selector */}
              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1.5">
                  Scoped Branches (At least 1 required) *
                </label>
                <div className="p-3 bg-[#F4F5F7] dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl space-y-2 max-h-40 overflow-y-auto">
                  {branches.length === 0 ? (
                    <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5]">No branches found. Please create a branch first.</p>
                  ) : (
                    branches.map((b) => (
                      <label
                        key={b.id}
                        className="flex items-center gap-2.5 text-xs font-semibold text-[#171717] dark:text-white cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedBranchIds.includes(b.id)}
                          onChange={() => toggleBranchSelection(b.id)}
                          className="w-4 h-4 rounded text-[#03045E] focus:ring-[#03045E]"
                        />
                        <span>{b.name} ({b.branchCode})</span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#CCCBD0] dark:border-[#3D3D3D]">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button aria-label="Assign Member"
                  type="submit"
                  disabled={isAssigning}
                  className="px-6 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold shadow-sm hover:bg-[#020344] transition flex items-center gap-2"
                >
                  {isAssigning ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <span>Assign Member</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Custom Role Modal */}
      {isRoleModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#242424] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#CCCBD0] dark:border-[#3D3D3D] max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-[#171717] dark:text-white">{editingRoleId ? "Edit Custom Shop Role" : "Create Custom Shop Role"}</h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9A9FA5] mt-1">
              Select permissions for your team members or choose from popular templates.
            </p>

            {roleError && (
              <div className="p-3 my-3 rounded-xl bg-[rgba(255,71,71,0.12)] dark:bg-[rgba(255,71,71,0.12)] border border-[#FF4747]/30 dark:border-[#FF4747]/40 text-[#FF4747] text-xs flex items-center gap-2">
                <AlertCircle aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                <span>{roleError}</span>
              </div>
            )}

            {roleSuccess && (
              <div className="p-3 my-3 rounded-xl bg-[rgba(52,191,135,0.12)] dark:bg-[#152A20] border border-[#34BF87]/30 dark:border-[#34BF87]/40 text-[#34BF87] text-xs flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="w-[16px] h-[16px] shrink-0" />
                <span>{roleSuccess}</span>
              </div>
            )}

            {/* Quick Templates */}
            <div className="my-3">
              <span className="text-[11px] font-bold text-[#6B7280] dark:text-[#9A9FA5] uppercase block mb-1.5">
                Quick Role Templates
              </span>
              <div className="flex flex-wrap gap-1.5">
                {templates.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-[#EFF4FF] dark:bg-[#03045E]/20 text-[#03045E] dark:text-[#E1EAFF] font-bold border border-[#E1EAFF] dark:border-[#03045E]/30 hover:bg-[#E1EAFF] dark:hover:bg-[#03045E]/30 transition"
                  >
                    + {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleRoleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1">
                  Role Title / Magaca Doorka *
                </label>
                <input
                  type="text"
                  required
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="e.g. Warehouse Shift Lead"
                  className="w-full h-10 px-3.5 text-xs bg-white dark:bg-[#1E1E1E] text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl outline-none focus:border-[#03045E]"
                />
              </div>

              {/* Permissions List */}
              <div>
                <label className="block text-xs font-bold text-[#171717] dark:text-white uppercase mb-1.5">
                  Permissions Matrix ({selectedPermissions.length} selected) *
                </label>
                <div className="p-3 bg-[#F4F5F7] dark:bg-[#1E1E1E] border border-[#CCCBD0] dark:border-[#3D3D3D] rounded-xl space-y-2 max-h-52 overflow-y-auto">
                  {availablePermissions.map((perm) => (
                    <label
                      key={perm.key}
                      className="flex items-center gap-2.5 text-xs font-semibold text-[#171717] dark:text-white cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(perm.key)}
                        onChange={() => togglePermission(perm.key)}
                        className="w-4 h-4 rounded text-[#03045E] focus:ring-[#03045E]"
                      />
                      <span>
                        <strong>{perm.label}</strong>{" "}
                        <span className="text-[10px] text-[#6B7280] dark:text-[#9A9FA5]">({perm.key})</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#CCCBD0] dark:border-[#3D3D3D]">
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#CCCBD0] dark:border-[#3D3D3D] text-xs font-bold text-[#6B7280] dark:text-[#9A9FA5] hover:text-[#171717] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button aria-label={editingRoleId ? "Save Changes" : "Create Role"}
                  type="submit"
                  disabled={isCreatingRole}
                  className="px-6 py-2.5 rounded-xl bg-[#03045E] text-white text-xs font-bold shadow-sm hover:bg-[#020344] transition flex items-center gap-2"
                >
                  {isCreatingRole ? <RefreshCw aria-hidden="true" className="w-[16px] h-[16px] animate-spin motion-reduce:animate-none" /> : <span>{editingRoleId ? "Save Changes" : "Create Role"}</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
