import { Crown, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { RowActionsMenu } from "@/client/components/RowActionsMenu";
import { Badge } from "@/client/components/ui/badge";
import { DropdownMenuItem } from "@/client/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/client/components/ui/table";
import { useI18n, type TranslationKey } from "@/client/i18n";
import { hasOrgPermission } from "@/lib/org-permissions";

const ROLE_LABEL_KEYS = {
  owner: "settings.team.roles.owner",
  admin: "settings.team.roles.admin",
  member: "settings.team.roles.member",
} as const satisfies Record<string, TranslationKey>;

function isKnownRole(role: string): role is keyof typeof ROLE_LABEL_KEYS {
  return Object.hasOwn(ROLE_LABEL_KEYS, role);
}

function formatRole(role: string, t: ReturnType<typeof useI18n>["t"]) {
  return role
    .split(",")
    .map((name) => {
      const trimmed = name.trim();
      return isKnownRole(trimmed) ? t(ROLE_LABEL_KEYS[trimmed]) : trimmed;
    })
    .join(", ");
}

export type Member = {
  id: string;
  userId: string;
  role: string;
  user: { name?: string | null; email: string };
};

type Invitation = {
  id: string;
  email: string;
  role?: string | null;
  expiresAt: Date | string;
};

export function MemberRow({
  member,
  isSelf,
  canManageTeam,
  isOwner,
  isRemoving,
  onRemove,
  onTransferOwnership,
}: {
  member: Member;
  isSelf: boolean;
  canManageTeam: boolean;
  isOwner: boolean;
  isRemoving: boolean;
  onRemove: () => void;
  onTransferOwnership: () => void;
}) {
  const { t } = useI18n();
  const memberIsOwner = hasOrgPermission(member.role, {
    billing: ["manage"],
  });
  // Owners are protected server-side (only an owner can touch an owner; the
  // last owner can't be removed) — don't render controls that would just 403.
  const canRemove = canManageTeam && !isSelf && (!memberIsOwner || isOwner);
  // Owners can always remove, so this only ever adds to the remove menu.
  const canTransferOwnership = isOwner && !isSelf && !memberIsOwner;
  const [isConfirmingRemove, setIsConfirmingRemove] = useState(false);

  return (
    <TableRow>
      <TableCell className="max-w-[280px]">
        <p className="truncate font-medium" data-ph-mask>
          {member.user.name || member.user.email}
          {isSelf ? (
            <span className="font-normal text-muted-foreground">
              {t("settings.team.youSuffix")}
            </span>
          ) : null}
        </p>
        <p className="truncate text-xs text-muted-foreground" data-ph-mask>
          {member.user.email}
        </p>
      </TableCell>
      <TableCell>
        <Badge variant="secondary">{formatRole(member.role, t)}</Badge>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {t("settings.team.statusActive")}
      </TableCell>
      <TableCell>
        {canRemove ? (
          <RowActionsMenu
            label={t("settings.common.actionsFor", { name: member.user.email })}
          >
            {canTransferOwnership ? (
              <DropdownMenuItem onClick={onTransferOwnership}>
                <Crown />
                {t("settings.team.transferOwnership")}
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              variant="destructive"
              disabled={isRemoving}
              onClick={() => setIsConfirmingRemove(true)}
            >
              <Trash2 />
              {t("settings.team.removeMember")}
            </DropdownMenuItem>
          </RowActionsMenu>
        ) : null}
        {isConfirmingRemove ? (
          <ConfirmDialog
            title={t("settings.team.removeConfirmTitle", {
              email: member.user.email,
            })}
            confirmLabel={t("settings.team.removeMember")}
            destructive
            onClose={() => setIsConfirmingRemove(false)}
            onConfirm={() => {
              setIsConfirmingRemove(false);
              onRemove();
            }}
          >
            {t("settings.team.removeConfirmBody")}
          </ConfirmDialog>
        ) : null}
      </TableCell>
    </TableRow>
  );
}

export function InvitationRow({
  invitation,
  canManageTeam,
  isResending,
  isCanceling,
  onResend,
  onCancel,
}: {
  invitation: Invitation;
  canManageTeam: boolean;
  isResending: boolean;
  isCanceling: boolean;
  onResend: () => void;
  onCancel: () => void;
}) {
  const { t, formatDate } = useI18n();
  return (
    <TableRow>
      <TableCell className="max-w-[280px]">
        <p className="truncate font-medium" data-ph-mask>
          {invitation.email}
        </p>
      </TableCell>
      <TableCell>
        <Badge variant="secondary">
          {formatRole(invitation.role ?? "member", t)}
        </Badge>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {t("settings.team.invitedExpires", {
          date: formatDate(invitation.expiresAt),
        })}
      </TableCell>
      <TableCell>
        {canManageTeam ? (
          <RowActionsMenu
            label={t("settings.team.invitationActions", {
              email: invitation.email,
            })}
          >
            <DropdownMenuItem disabled={isResending} onClick={onResend}>
              <Send />
              {t("settings.team.resendInvitation")}
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={isCanceling}
              onClick={onCancel}
            >
              <Trash2 />
              {t("settings.team.cancelInvitation")}
            </DropdownMenuItem>
          </RowActionsMenu>
        ) : null}
      </TableCell>
    </TableRow>
  );
}
