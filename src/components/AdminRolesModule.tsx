import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckSquare,
  Lock,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Square,
  Trash2,
  Users,
} from 'lucide-react';
import {
  GLASS_BTN_LIGHT,
  GLASS_BTN_PRIMARY,
  GLASS_BTN_ROSE,
} from '../lib/buttonStyles';
import { generateId } from '../services/atelierStore';
import type { AdminRole, AdminSection } from '../types';
import { useToast } from './ToastProvider';

export const ADMIN_MODULE_CATALOG: Array<{
  id: AdminSection;
  label: string;
  summary: string;
}> = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    summary: 'Overview KPIs, conversion funnel & studio shortcuts',
  },
  {
    id: 'home',
    label: 'Home & Hero',
    summary: 'Hero headline, banner photo & trust highlight cards',
  },
  {
    id: 'about',
    label: 'About & Founder',
    summary: 'Founder profile, bio, photo & craft pillars',
  },
  {
    id: 'services',
    label: 'Services & Cuts',
    summary: 'Core tailoring services & specialty cuts',
  },
  {
    id: 'classes',
    label: 'Tailoring Classes',
    summary: 'Practical workshops, schedules & summaries',
  },
  {
    id: 'gallery',
    label: 'Portfolio Gallery',
    summary: 'Blouses, gowns, Aari work & uniform pieces',
  },
  {
    id: 'international',
    label: 'International Orders',
    summary: 'Worldwide shipping steps & NRI specialties',
  },
  {
    id: 'footer',
    label: 'Website Footer',
    summary: 'Footer studio note, timings heading & copyright text',
  },
  {
    id: 'reviews_map',
    label: 'Reviews & Google Map',
    summary: 'Map pin coordinates, Google link & customer testimonials',
  },
  {
    id: 'chatbot',
    label: 'AI Chatbot',
    summary: 'Stitch Advisor name, greeting, prompt & starter questions',
  },
  {
    id: 'inquiries',
    label: 'Enquiries',
    summary: 'Customer booking forms, drafts & WhatsApp follow-up',
  },
  {
    id: 'visitors',
    label: 'Visitor Logs',
    summary: 'Website visitor logs, device, location & session stats',
  },
  {
    id: 'roles',
    label: 'Roles & Access',
    summary: 'Create staff roles & choose module permissions',
  },
  {
    id: 'settings',
    label: 'Settings',
    summary: 'Shop address, phone, WhatsApp & auto-save config',
  },
];

function parseEmailList(raw: string): string[] {
  return raw
    .split(/[\s,;]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

interface RoleEditorPageProps {
  initialRole: AdminRole | null;
  availableModules: Array<{
    id: AdminSection;
    label: string;
    summary: string;
  }>;
  isOwnerAdmin: boolean;
  callerCanDelete: boolean;
  currentUserEmail: string | null;
  onBack: () => void;
  onSave: (data: Omit<AdminRole, 'updatedAt'>, isNew: boolean) => Promise<void>;
}

const RoleEditorPage: React.FC<RoleEditorPageProps> = ({
  initialRole,
  availableModules,
  isOwnerAdmin,
  callerCanDelete,
  currentUserEmail,
  onBack,
  onSave,
}) => {
  const { showToast } = useToast();
  const isNew = !initialRole;
  const availableIds = useMemo(
    () => new Set<AdminSection>(availableModules.map((m) => m.id)),
    [availableModules]
  );

  const defaultInitialPerms = useMemo<AdminSection[]>(() => {
    if (initialRole?.permissions && initialRole.permissions.length > 0) {
      const valid = initialRole.permissions.filter((p) => availableIds.has(p));
      if (valid.length > 0) return valid;
    }
    const preset = availableModules
      .filter((m) => m.id === 'dashboard' || m.id === 'inquiries')
      .map((m) => m.id);
    if (preset.length > 0) return preset;
    return availableModules[0] ? [availableModules[0].id] : ['dashboard'];
  }, [initialRole, availableModules, availableIds]);

  const [name, setName] = useState(initialRole?.name ?? '');
  const [permissions, setPermissions] = useState<AdminSection[]>(defaultInitialPerms);
  const [canEdit, setCanEdit] = useState(initialRole ? initialRole.canEdit : true);
  const [canDelete, setCanDelete] = useState(
    initialRole ? Boolean(initialRole.canDelete && (isOwnerAdmin || callerCanDelete)) : false
  );
  const [assignedEmails, setAssignedEmails] = useState(initialRole?.assignedEmails ?? '');
  const [isActive, setIsActive] = useState(initialRole ? initialRole.isActive : true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const togglePermission = (modId: AdminSection) => {
    setPermissions((prev) => {
      if (prev.includes(modId)) {
        if (prev.length === 1) {
          setErrorMsg('At least one module must remain selected.');
          return prev;
        }
        setErrorMsg(null);
        return prev.filter((id) => id !== modId);
      }
      setErrorMsg(null);
      return [...prev, modId];
    });
  };

  const handleSelectAll = () => {
    setErrorMsg(null);
    setPermissions(availableModules.map((m) => m.id));
  };

  const handleMinimalAccess = () => {
    setErrorMsg(null);
    const preset = availableModules
      .filter((m) => m.id === 'dashboard' || m.id === 'inquiries' || m.id === 'visitors')
      .map((m) => m.id);
    setPermissions(preset.length > 0 ? preset : availableModules.slice(0, 1).map((m) => m.id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setErrorMsg('Please enter a role name (at least 2 characters).');
      return;
    }

    const emails = parseEmailList(assignedEmails);
    if (emails.length === 0 || !emails.every(isValidEmailAddress)) {
      setErrorMsg('Enter at least one valid email address.');
      return;
    }

    if (!isOwnerAdmin) {
      const selfLower = currentUserEmail?.trim().toLowerCase();
      if (emails.includes('rvanthana02@gmail.com') || (selfLower && emails.includes(selfLower))) {
        setErrorMsg('Assign staff emails different from the owner or your own account.');
        return;
      }
    }

    const orderedPerms = availableModules.map((m) => m.id).filter((id) => permissions.includes(id));
    if (orderedPerms.length === 0) {
      setErrorMsg('Select at least one module for this role.');
      return;
    }

    setErrorMsg(null);
    setSaving(true);
    try {
      await onSave(
        {
          id: initialRole?.id ?? generateId('role'),
          name: cleanName.slice(0, 80),
          permissions: orderedPerms,
          canEdit,
          canDelete: isOwnerAdmin || callerCanDelete ? canDelete : false,
          assignedEmails: emails.join(', ').slice(0, 500),
          isActive,
          isSystem: isOwnerAdmin ? Boolean(initialRole?.isSystem) : false,
        },
        isNew
      );
      showToast({
        title: isNew ? 'Role Created' : 'Role Updated',
        description: `${cleanName} · ${orderedPerms.length} modules enabled`,
      });
      onBack();
    } catch {
      setErrorMsg('Could not save role changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-stone-200">
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer mb-3 ${GLASS_BTN_LIGHT}`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Roles &amp; Access
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
          {isNew ? 'Create New Role' : `Edit Role: ${initialRole?.name}`}
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Assign staff email addresses and choose accessible modules for this role.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-4xl bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 lg:p-8 space-y-6 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="role-name-input"
              className="block text-xs font-semibold text-[#181412] mb-1.5"
            >
              Role Name *
            </label>
            <input
              id="role-name-input"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Tailoring Coordinator"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
          </div>

          <div>
            <label
              htmlFor="role-emails-input"
              className="block text-xs font-semibold text-[#181412] mb-1.5"
            >
              Assigned Staff Emails *
            </label>
            <input
              id="role-emails-input"
              type="text"
              required
              maxLength={500}
              value={assignedEmails}
              onChange={(e) => setAssignedEmails(e.target.value)}
              placeholder="staff@gmail.com, coordinator@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#FBF9F6] border border-stone-200 focus:outline-none focus:border-[#831835]"
            />
            <p className="text-[11px] text-stone-500 mt-1">
              Comma-separated Google emails allowed for this role.
            </p>
          </div>
        </div>

        {/* Access Modules Selector */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#181412]">
                Select Access Modules ({permissions.length} / {availableModules.length})
              </p>
              <p className="text-[11px] text-stone-500">
                Checked modules will be accessible when this role signs in.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAll}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_LIGHT}`}
              >
                Select All
              </button>
              <button
                type="button"
                onClick={handleMinimalAccess}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${GLASS_BTN_LIGHT}`}
              >
                Front Desk Preset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {availableModules.map((mod) => {
              const checked = permissions.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => togglePermission(mod.id)}
                  aria-pressed={checked}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                    checked
                      ? 'bg-rose-50/70 border-[#831835]/40 text-[#181412]'
                      : 'bg-[#FBF9F6] border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[#831835] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <span className="block text-xs font-semibold leading-tight">{mod.label}</span>
                    <span className="block text-[11px] text-stone-500 mt-0.5 leading-snug">
                      {mod.summary}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Capabilities */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#181412]">Action Rights &amp; Status</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF9F6] border border-stone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={canEdit}
                onChange={(e) => setCanEdit(e.target.checked)}
                className="mt-0.5 accent-[#831835]"
              />
              <div>
                <span className="block text-xs font-semibold text-[#181412]">
                  Add &amp; Edit Items
                </span>
                <span className="block text-[11px] text-stone-500 mt-0.5">
                  Create or update records
                </span>
              </div>
            </label>

            {(isOwnerAdmin || callerCanDelete) && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF9F6] border border-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canDelete}
                  onChange={(e) => setCanDelete(e.target.checked)}
                  className="mt-0.5 accent-[#831835]"
                />
                <div>
                  <span className="block text-xs font-semibold text-[#181412]">
                    Remove / Delete
                  </span>
                  <span className="block text-[11px] text-stone-500 mt-0.5">
                    Delete entries permanently
                  </span>
                </div>
              </label>
            )}

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FBF9F6] border border-stone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="mt-0.5 accent-[#831835]"
              />
              <div>
                <span className="block text-xs font-semibold text-[#181412]">Role Active</span>
                <span className="block text-[11px] text-stone-500 mt-0.5">
                  Enabled for staff access
                </span>
              </div>
            </label>
          </div>
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
          >
            {errorMsg}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200">
          <button
            type="button"
            onClick={onBack}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${GLASS_BTN_LIGHT}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60 cursor-pointer ${GLASS_BTN_PRIMARY}`}
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving Role...' : isNew ? 'Create Role' : 'Save Role Access'}
          </button>
        </div>
      </form>
    </div>
  );
};

interface AdminRolesModuleProps {
  roles: AdminRole[];
  allowedSections: AdminSection[];
  currentUserRoleId?: string | null;
  currentUserEmail?: string | null;
  canEdit: boolean;
  canDelete: boolean;
  isOwnerAdmin?: boolean;
  onSaveRole: (data: Omit<AdminRole, 'updatedAt'>, isNew: boolean) => Promise<void>;
  onRemoveRole: (role: AdminRole) => void;
}

export const AdminRolesModule: React.FC<AdminRolesModuleProps> = ({
  roles,
  allowedSections,
  currentUserRoleId = null,
  currentUserEmail = null,
  canEdit,
  canDelete,
  isOwnerAdmin = false,
  onSaveRole,
  onRemoveRole,
}) => {
  const [editingRole, setEditingRole] = useState<AdminRole | null | undefined>(undefined);

  const delegableModules = useMemo(() => {
    if (isOwnerAdmin) return ADMIN_MODULE_CATALOG;
    const allowedSet = new Set<AdminSection>(allowedSections);
    return ADMIN_MODULE_CATALOG.filter(
      (mod) => mod.id !== 'roles' && allowedSet.has(mod.id)
    );
  }, [isOwnerAdmin, allowedSections]);

  const visibleRoles = useMemo(() => {
    if (isOwnerAdmin) return roles;
    return roles.filter((role) => {
      if (role.isSystem || role.id === 'role-super-admin') return false;
      if (currentUserRoleId && role.id === currentUserRoleId) return false;
      if (role.permissions.includes('roles')) return false;
      return true;
    });
  }, [roles, isOwnerAdmin, currentUserRoleId]);

  const canModifyRoles = Boolean(canEdit && (isOwnerAdmin || delegableModules.length > 0));
  const canDeleteRoles = Boolean(canDelete && (isOwnerAdmin || delegableModules.length > 0));

  if (editingRole !== undefined) {
    return (
      <RoleEditorPage
        initialRole={editingRole}
        availableModules={delegableModules}
        isOwnerAdmin={isOwnerAdmin}
        callerCanDelete={canDelete}
        currentUserEmail={currentUserEmail}
        onBack={() => setEditingRole(undefined)}
        onSave={onSaveRole}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181412]">
            Roles &amp; Access Control
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            {isOwnerAdmin
              ? 'Create staff roles, assign Google emails, and configure module access.'
              : 'Create and assign team roles within your permitted modules.'}
          </p>
        </div>

        <button
          type="button"
          disabled={!canModifyRoles}
          onClick={() => setEditingRole(null)}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 self-start sm:self-auto ${GLASS_BTN_PRIMARY}`}
        >
          <Plus className="w-3.5 h-3.5" />
          New Role
        </button>
      </div>

      {visibleRoles.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 text-center shadow-xs">
          <p className="text-sm font-medium text-[#181412]">No staff roles created yet.</p>
          <p className="text-xs text-stone-500 mt-1">
            Click &ldquo;New Role&rdquo; to add and assign a sub-role.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {visibleRoles.map((role) => (
            <article
              key={role.id}
              className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 shadow-xs"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-[#831835] shrink-0" />
                    <h2 className="font-display text-xl font-semibold text-[#181412]">
                      {role.name}
                    </h2>
                    {isOwnerAdmin && role.isSystem && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-stone-600 border border-stone-200">
                        <Lock className="w-2.5 h-2.5" />
                        Super Admin
                      </span>
                    )}
                  </div>

                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      role.isActive
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-stone-100 text-stone-600 border-stone-200'
                    }`}
                  >
                    {role.isActive ? 'Active' : 'Disabled'}
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 text-xs text-stone-700 max-w-full">
                  <Users className="w-3.5 h-3.5 shrink-0 text-[#831835]" />
                  <span className="truncate font-mono">{role.assignedEmails}</span>
                </div>

                <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-3 text-xs text-stone-600">
                  <span>
                    Edit:{' '}
                    <strong className="text-[#181412]">
                      {role.canEdit ? 'Allowed' : 'View Only'}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Remove:{' '}
                    <strong className="text-[#181412]">
                      {role.canDelete ? 'Allowed' : 'Restricted'}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={!canModifyRoles}
                  onClick={() => setEditingRole(role)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 ${GLASS_BTN_LIGHT}`}
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
                {!role.isSystem && (
                  <button
                    type="button"
                    disabled={!canDeleteRoles}
                    onClick={() => onRemoveRole(role)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 ${GLASS_BTN_ROSE}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
