import { useMemo } from "react";
import { projectsQueryOptions } from "@/client/features/projects/projectQueries";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { revalidateLogic } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAppForm } from "@/client/components/form/useAppForm";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { FieldDescription } from "@/client/components/ui/field";
import { RichText, useI18n } from "@/client/i18n";
import {
  getLastProjectId,
  setLastProjectId,
} from "@/client/lib/active-project";
import {
  getErrorCode,
  getStandardErrorMessage,
} from "@/client/lib/error-messages";
import {
  DEFAULT_LOCATION_CODE,
  getLanguageCode,
} from "@/client/features/keywords/locations";
import { ProjectMarketFields } from "@/client/features/projects/ProjectMarketFields";
import { toastInitialAudit } from "@/client/features/projects/initialAuditToast";
import { createProject } from "@/serverFunctions/projects";
import { isEveryAppClientAuthMode } from "@/lib/auth-mode";

type CreateProjectValues = {
  name: string;
  domain: string;
  market: { locationCode: number; languageCode: string };
};

// The server sends only the error code, so the field messages live here.
const SERVER_FIELD_ERROR_KEYS = new Map<
  string,
  {
    field: "name" | "domain";
    key: "projects.create.invalidDomain" | "projects.create.defaultConflict";
  }
>([
  [
    "VALIDATION_ERROR",
    { field: "domain", key: "projects.create.invalidDomain" },
  ],
  ["CONFLICT", { field: "name", key: "projects.create.defaultConflict" }],
]);

export function CreateProjectModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createProjectSchema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(1, t("projects.create.nameRequired")),
        domain: z.string(),
        market: z.object({
          locationCode: z.number(),
          languageCode: z.string(),
        }),
      }),
    [t],
  );
  // A new project starts in the market of the project the user is working in.
  const projects = useQuery(projectsQueryOptions());
  const currentProject = projects.data?.find(
    (project) => project.id === getLastProjectId(),
  );

  const createMutation = useMutation({
    mutationFn: (values: CreateProjectValues) =>
      createProject({
        data: {
          name: values.name.trim(),
          domain: values.domain.trim() || undefined,
          ...values.market,
        },
      }),
    // The form shows field errors inline and toasts the rest itself.
    meta: { errorToast: false },
    onSuccess: async (created) => {
      setLastProjectId(created.id);
      await queryClient.invalidateQueries({
        queryKey: projectsQueryOptions().queryKey,
      });
      await queryClient.invalidateQueries({
        queryKey: ["dashboardActivation"],
      });
      onClose();
      toast.success(t("projects.create.createdToast"));
      toastInitialAudit(created.initialAudit);
      // Continue setup through the new project’s dashboard.
      void navigate({
        to: "/p/$projectId",
        params: { projectId: created.id },
      });
    },
  });

  const form = useAppForm({
    defaultValues: {
      name: "",
      domain: "",
      market: {
        locationCode: currentProject?.locationCode ?? DEFAULT_LOCATION_CODE,
        languageCode:
          currentProject?.languageCode ??
          getLanguageCode(DEFAULT_LOCATION_CODE),
      },
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: createProjectSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        await createMutation.mutateAsync(value);
      } catch (error) {
        const entry = SERVER_FIELD_ERROR_KEYS.get(getErrorCode(error) ?? "");
        if (entry) {
          formApi.setErrorMap({
            onSubmit: { fields: { [entry.field]: t(entry.key) } },
          });
        } else {
          toast.error(getStandardErrorMessage(error));
        }
      }
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !createMutation.isPending) onClose();
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{t("projects.actions.newProject")}</DialogTitle>
            </DialogHeader>

            <form.AppField name="name">
              {(field) => (
                <field.TextField
                  label={t("projects.fields.name")}
                  placeholder={t("projects.fields.namePlaceholder")}
                  maxLength={120}
                  required
                />
              )}
            </form.AppField>

            <p className="text-sm text-muted-foreground">
              {isEveryAppClientAuthMode()
                ? t("projects.fields.domainAuditHintEveryApp")
                : t("projects.fields.domainAuditHint")}
            </p>
            <form.AppField name="domain">
              {(field) => (
                <field.TextField
                  label={
                    <RichText
                      id="projects.fields.domainLabelOptional"
                      components={{
                        muted: (children) => (
                          <span className="font-normal text-muted-foreground">
                            {children}
                          </span>
                        ),
                      }}
                    />
                  }
                  description={t("projects.create.domainDescription")}
                  placeholder="example.com"
                  maxLength={255}
                />
              )}
            </form.AppField>

            <div className="flex flex-col gap-2">
              <form.Field name="market">
                {(field) => (
                  <ProjectMarketFields
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                )}
              </form.Field>
              <FieldDescription>
                {t("projects.create.marketDescription")}
              </FieldDescription>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={createMutation.isPending}
              >
                {t("common.actions.cancel")}
              </Button>
              <form.SubmitButton>
                {t("projects.create.submit")}
              </form.SubmitButton>
            </DialogFooter>
          </form.Form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}
