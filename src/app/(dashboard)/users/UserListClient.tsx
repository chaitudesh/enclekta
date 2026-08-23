"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Edit, Plus, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import UserFormModal from "./UserFormModal";

export type UserRecord = { id: string; name: string; email: string; role: string; createdAt: string };

const roleStyles: Record<string, string> = {
  ADMIN: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  MANAGER: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  EMPLOYEE: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  ACCOUNTS: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  SALES: "bg-pink-500/20 text-pink-300 border-pink-500/30",
};

export default function UserListClient({ initialUsers, currentUserId }: { initialUsers: UserRecord[]; currentUserId: string }) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [userToEdit, setUserToEdit] = useState<UserRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();
  const filteredUsers = users.filter((user) => `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(search.toLowerCase()));

  function closeModal() { setIsModalOpen(false); setUserToEdit(null); }
  function handleSaved(user: UserRecord) {
    setUsers((current) => userToEdit ? current.map((item) => item.id === user.id ? { ...user, createdAt: item.createdAt } : item) : [user, ...current]);
    closeModal();
    router.refresh();
  }
  async function deleteUser(user: UserRecord) {
    if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) return;
    setError(""); setDeletingId(user.id);
    try {
      const response = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to delete user");
      setUsers((current) => current.filter((item) => item.id !== user.id)); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Failed to delete user"); }
    finally { setDeletingId(null); }
  }

  return <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
    <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row gap-4 justify-between">
      <div className="relative w-full sm:w-96"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users..." className="w-full pl-10 pr-4 py-2 bg-black/20 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary/50" /></div>
      <button onClick={() => { setUserToEdit(null); setIsModalOpen(true); }} className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl font-medium hover:bg-primary/90"><Plus className="w-4 h-4" />Add User</button>
    </div>
    {error && <div className="mx-6 mt-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">{error}</div>}
    <div className="overflow-x-auto"><table className="w-full text-left border-collapse"><thead><tr className="border-b border-white/10 bg-black/20 text-muted-foreground text-xs uppercase tracking-wider"><th className="px-6 py-4 font-medium">User</th><th className="px-6 py-4 font-medium">Role</th><th className="px-6 py-4 font-medium">Created</th><th className="px-6 py-4 font-medium text-right">Actions</th></tr></thead><tbody className="divide-y divide-white/5"><AnimatePresence>{filteredUsers.length ? filteredUsers.map((user) => <motion.tr key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="hover:bg-white/[0.02]"><td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">{user.name.charAt(0).toUpperCase()}</div><div><p className="font-medium text-foreground">{user.name}{user.id === currentUserId && <span className="ml-2 text-xs text-muted-foreground">(You)</span>}</p><p className="text-xs text-muted-foreground">{user.email}</p></div></div></td><td className="px-6 py-4"><span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${roleStyles[user.role] ?? "bg-gray-500/20 text-gray-300 border-gray-500/30"}`}>{user.role}</span></td><td className="px-6 py-4 text-sm text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</td><td className="px-6 py-4"><div className="flex justify-end gap-2"><button aria-label={`Edit ${user.name}`} onClick={() => { setUserToEdit(user); setIsModalOpen(true); }} className="p-2 hover:bg-white/10 rounded-lg text-white hover:text-primary"><Edit className="w-4 h-4" /></button><button aria-label={`Delete ${user.name}`} disabled={user.id === currentUserId || deletingId === user.id} onClick={() => deleteUser(user)} className="p-2 hover:bg-white/10 rounded-lg text-white hover:text-destructive disabled:opacity-40 disabled:cursor-not-allowed"><Trash2 className="w-4 h-4" /></button></div></td></motion.tr>) : <tr><td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">No users found.</td></tr>}</AnimatePresence></tbody></table></div>
    <AnimatePresence>{isModalOpen && <UserFormModal userToEdit={userToEdit} onClose={closeModal} onSuccess={handleSaved} />}</AnimatePresence>
  </div>;
}
