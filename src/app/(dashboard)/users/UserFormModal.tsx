"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { UserRecord } from "./UserListClient";

const roles = ["ADMIN", "MANAGER", "EMPLOYEE", "ACCOUNTS", "SALES"];

export default function UserFormModal({ userToEdit, onClose, onSuccess }: { userToEdit: UserRecord | null; onClose: () => void; onSuccess: (user: UserRecord) => void }) {
  const [formData, setFormData] = useState({ name: userToEdit?.name ?? "", email: userToEdit?.email ?? "", password: "", role: userToEdit?.role ?? "EMPLOYEE" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const editing = Boolean(userToEdit);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(""); setIsLoading(true);
    try {
      const response = await fetch(editing ? `/api/users/${userToEdit!.id}` : "/api/users", {
        method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to save user");
      onSuccess({ ...data, createdAt: data.createdAt ?? new Date().toISOString() });
    } catch (err) { setError(err instanceof Error ? err.message : "An unexpected error occurred"); }
    finally { setIsLoading(false); }
  }

  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg glass-card rounded-2xl shadow-2xl overflow-hidden border border-white/10">
      <div className="p-6 border-b border-white/10 flex justify-between items-center"><h2 className="text-xl font-semibold text-foreground">{editing ? "Edit User" : "Add New User"}</h2><button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-muted-foreground"><X className="w-5 h-5" /></button></div>
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">{error}</div>}
        <div><label className="block text-sm font-medium text-muted-foreground mb-1">Name</label><input required value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-black/20 border border-white/10 focus:outline-none focus:border-primary/50" placeholder="Jane Doe" /></div>
        <div><label className="block text-sm font-medium text-muted-foreground mb-1">Email</label><input type="email" required value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-black/20 border border-white/10 focus:outline-none focus:border-primary/50" placeholder="jane@example.com" /></div>
        <div><label className="block text-sm font-medium text-muted-foreground mb-1">{editing ? "New Password (optional)" : "Password"}</label><input type="password" required={!editing} minLength={8} value={formData.password} onChange={(event) => setFormData({ ...formData, password: event.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-black/20 border border-white/10 focus:outline-none focus:border-primary/50" placeholder={editing ? "Leave blank to keep current password" : "At least 8 characters"} /></div>
        <div><label className="block text-sm font-medium text-muted-foreground mb-1">Role</label><select value={formData.role} onChange={(event) => setFormData({ ...formData, role: event.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-black/20 border border-white/10 focus:outline-none focus:border-primary/50">{roles.map((role) => <option key={role} value={role} className="bg-background">{role}</option>)}</select></div>
        <div className="pt-4 flex justify-end gap-3"><button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-medium text-muted-foreground hover:bg-white/5">Cancel</button><button disabled={isLoading} className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50">{isLoading ? "Saving..." : "Save User"}</button></div>
      </form>
    </motion.div>
  </div>;
}
