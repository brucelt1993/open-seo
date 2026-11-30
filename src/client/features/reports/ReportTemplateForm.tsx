import { useMemo } from "react";
import { revalidateLogic } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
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
import { useI18n } from "@/client/i18n";
import { captureClientEvent } from "@/client/lib/posthog";
import { saveReportTemplate } from "@/serverFunctions/reportTemplates";
import {
  REPORT_TEMPLATE_MAX_DESCRIPTION_CHARS,
  REPORT_TEMPLATE_MAX_INSTRUCTIONS_CHARS,
  REPORT_TEMPLATE_MAX_NAME_CHARS,
  REPORT_TEMPLATE_MAX_PER_PROJECT,
  type ReportTemplate,
} from "@/types/schemas/report-templates";

type TemplateFormValues = {
  name: string;
  description: string;
  instructions: string;
};

type TranslateFn = ReturnType<typeof useI18n>["t"];
type FormatNumberFn = ReturnType<typeof useI18n>["formatNumber"];

function localizeTemplateSaveError(
  message: string,
  t: TranslateFn,
  formatNumber: FormatNumberFn,
): string {
  if (message.startsWith("Name is ")) {
    return t("reports.templateForm.validation.nameTooLong", {
      max: formatNumber(REPORT_TEMPLATE_MAX_NAME_CHARS),
    });
  }
  if (message.startsWith("Description is ")) {
    return t("reports.templateForm.validation.descriptionTooLong", {
      max: formatNumber(REPORT_TEMPLATE_MAX_DESCRIPTION_CHARS),
    });
  }
  if (message.startsWith("Instructions are ")) {
    return t("reports.templateForm.validation.instructionsTooLong", {
      max: formatNumber(REPORT_TEMPLATE_MAX_INSTRUCTIONS_CHARS),
    });
  }
  const duplicateMatch =
    /^A template named "(.+)" exists in this project /.exec(message);
  if (duplicateMatch) {
    return t("reports.templateForm.errors.duplicateName", {
      name: duplicateMatch[1],
    });
  }
  if (
    message.startsWith("This project has ") &&
    message.includes("report templates, the limit.")
  ) {
    return t("reports.templateForm.errors.projectLimit", {
      max: formatNumber(REPORT_TEMPLATE_MAX_PER_PROJECT),
    });
  }
  return message;
}

export function ReportTemplateForm({
  projectId,
  template,
  onClose,
  onSaved,
}: {
  projectId: string;
  /** The template being edited, or undefined when creating one. */
  template?: ReportTemplate;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t, formatNumber } = useI18n();

  // One form for create and edit. Caps are also checked server-side, and any
  // refusal from the service is localized before display.
  const formSchema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t("reports.templateForm.validation.nameRequired"))
          .max(
            REPORT_TEMPLATE_MAX_NAME_CHARS,
            t("reports.templateForm.validation.nameTooLong", {
              max: formatNumber(REPORT_TEMPLATE_MAX_NAME_CHARS),
            }),
          ),
        description: z
          .string()
          .trim()
          .min(1, t("reports.templateForm.validation.descriptionRequired"))
          .max(
            REPORT_TEMPLATE_MAX_DESCRIPTION_CHARS,
            t("reports.templateForm.validation.descriptionTooLong", {
              max: formatNumber(REPORT_TEMPLATE_MAX_DESCRIPTION_CHARS),
            }),
          ),
        instructions: z
          .string()
          .trim()
          .min(1, t("reports.templateForm.validation.instructionsRequired"))
          .max(
            REPORT_TEMPLATE_MAX_INSTRUCTIONS_CHARS,
            t("reports.templateForm.validation.instructionsTooLong", {
              max: formatNumber(REPORT_TEMPLATE_MAX_INSTRUCTIONS_CHARS),
            }),
          ),
      }),
    [t, formatNumber],
  );

  const saveMutation = useMutation({
    // A refusal (duplicate name, the cap) comes back as `{ ok: false }` rather
    // than an error, because thrown errors reach the client stripped to their
    // code. Rethrowing it here lets the mutation cache toast its message.
    mutationFn: async (values: TemplateFormValues) => {
      const result = await saveReportTemplate({
        data: { projectId, templateId: template?.id, ...values },
      });
      if (!result.ok) {
        throw new Error(
          localizeTemplateSaveError(result.message, t, formatNumber),
        );
      }
      return result;
    },
    onSuccess: (result) => {
      captureClientEvent("report_template:saved", {
        project_id: projectId,
        is_update: !result.created,
        source: "app",
      });
      toast.success(
        result.created
          ? t("reports.templateForm.createdToast")
          : t("reports.templateForm.savedToast"),
      );
      onSaved();
    },
  });

  const form = useAppForm({
    defaultValues: {
      name: template?.name ?? "",
      description: template?.description ?? "",
      instructions: template?.instructions ?? "",
    },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: formSchema },
    onSubmit: ({ value }) => saveMutation.mutateAsync(value),
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saveMutation.isPending) onClose();
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-2xl">
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>
                {template
                  ? t("reports.templateForm.editTitle")
                  : t("reports.templateForm.newTitle")}
              </DialogTitle>
            </DialogHeader>

            <form.AppField name="name">
              {(field) => (
                <field.TextField
                  label={t("reports.templateForm.fields.name.label")}
                  placeholder={t(
                    "reports.templateForm.fields.name.placeholder",
                  )}
                  required
                />
              )}
            </form.AppField>

            <form.AppField name="description">
              {(field) => (
                <field.TextField
                  label={t("reports.templateForm.fields.description.label")}
                  description={t(
                    "reports.templateForm.fields.description.hint",
                  )}
                  placeholder={t(
                    "reports.templateForm.fields.description.placeholder",
                  )}
                  required
                />
              )}
            </form.AppField>

            <form.AppField name="instructions">
              {(field) => (
                <field.TextareaField
                  label={t("reports.templateForm.fields.instructions.label")}
                  description={t(
                    "reports.templateForm.fields.instructions.hint",
                  )}
                  className="h-56 font-mono leading-relaxed md:text-xs"
                  placeholder={t(
                    "reports.templateForm.fields.instructions.placeholder",
                  )}
                  required
                />
              )}
            </form.AppField>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={saveMutation.isPending}
              >
                {t("common.actions.cancel")}
              </Button>
              <form.SubmitButton>
                {template
                  ? t("common.actions.saveChanges")
                  : t("reports.templateForm.createButton")}
              </form.SubmitButton>
            </DialogFooter>
          </form.Form>
        </form.AppForm>
      </DialogContent>
    </Dialog>
  );
}
