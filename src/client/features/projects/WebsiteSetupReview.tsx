import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LoaderCircle, Plus } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import {
  WebsiteCompetitorRow,
  type WebsiteCompetitor,
} from "./WebsiteCompetitorRow";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Card, CardContent } from "@/client/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/client/components/ui/field";
import { Input } from "@/client/components/ui/input";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/client/components/ui/table";
import { RichText, useI18n } from "@/client/i18n";
import type {
  SaveProjectWebsiteSetup,
  WebsiteResearch,
} from "@/types/schemas/projectWebsite";

export function WebsiteSetupReview({
  projectId,
  research,
  saving,
  error,
  onSave,
  onBack,
}: {
  projectId: string;
  research: WebsiteResearch;
  saving: boolean;
  error: boolean;
  onSave: (accepted: Omit<SaveProjectWebsiteSetup, "projectId">) => void;
  /** Omit when there is no earlier step to return to. */
  onBack?: () => void;
}) {
  const { t } = useI18n();
  const [brandName, setBrandName] = useState(research.name);
  const [competitors, setCompetitors] = useState<WebsiteCompetitor[]>(
    research.competitors.map(({ name, domain, notes }) => ({
      id: crypto.randomUUID(),
      name,
      domain,
      notes,
    })),
  );
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <Card className="w-full max-w-3xl py-6 md:py-8">
      <CardContent className="px-6 md:px-8">
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            onSave({
              name: brandName.trim(),
              domain: research.domain,
              overview: research.overview,
              suggestedTopics: research.suggestedTopics,
              suggestedKeywords: research.suggestedKeywords,
              competitors: competitors.map(({ name, domain, notes }) => ({
                name,
                domain,
                notes,
              })),
            });
          }}
        >
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {research.preserveCompetitors
                ? t("projects.setupReview.completeTitle")
                : t("projects.setupReview.editTitle")}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              <RichText
                id="projects.setupReview.contextHint"
                components={{
                  link: (children) => (
                    <Link
                      to="/p/$projectId/context"
                      params={{ projectId }}
                      className="text-foreground underline underline-offset-4"
                    >
                      {children}
                    </Link>
                  ),
                }}
              />
            </p>
          </div>
          <fieldset disabled={saving} className="min-w-0 space-y-5">
            <Field>
              <FieldLabel htmlFor="setup-brand-name">
                {t("projects.context.brandName.label")}
              </FieldLabel>
              <Input
                id="setup-brand-name"
                value={brandName}
                onChange={(event) => setBrandName(event.target.value)}
                maxLength={120}
                required
              />
              <FieldDescription>
                {t("projects.context.brandName.description")}
              </FieldDescription>
            </Field>
            {research.preserveCompetitors ? (
              <p className="text-sm text-muted-foreground">
                {t("projects.setupReview.preserveCompetitors")}
              </p>
            ) : (
              <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        {t("projects.setupReview.columns.name")}
                      </TableHead>
                      <TableHead>
                        {t("projects.setupReview.columns.website")}
                      </TableHead>
                      <TableHead>
                        <span className="sr-only">
                          {t("projects.setupReview.columns.actions")}
                        </span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {competitors.map((competitor, index) => (
                      <WebsiteCompetitorRow
                        key={competitor.id}
                        competitor={competitor}
                        index={index}
                        editing={editing === competitor.id}
                        onChange={(changed) =>
                          setCompetitors(
                            competitors.map((row) =>
                              row.id === changed.id ? changed : row,
                            ),
                          )
                        }
                        onEdit={() =>
                          setEditing(
                            editing === competitor.id ? null : competitor.id,
                          )
                        }
                        onRemove={() =>
                          setCompetitors(
                            competitors.filter(
                              (row) => row.id !== competitor.id,
                            ),
                          )
                        }
                      />
                    ))}
                    <TableRow>
                      <TableCell colSpan={3} className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={competitors.length >= 100}
                          onClick={() => {
                            const id = crypto.randomUUID();
                            setCompetitors([
                              ...competitors,
                              { id, name: "", domain: "", notes: "" },
                            ]);
                            setEditing(id);
                          }}
                        >
                          <Plus className="size-4" />{" "}
                          {t("projects.context.competitors.add")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            )}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>
                  {t("projects.setupReview.saveError")}
                </AlertDescription>
              </Alert>
            )}
            <div className="flex items-center justify-between gap-3">
              {onBack ? (
                <Button type="button" variant="outline" onClick={onBack}>
                  {t("common.actions.back")}
                </Button>
              ) : (
                <span />
              )}
              <Button
                type="submit"
                disabled={
                  !brandName.trim() ||
                  competitors.some(
                    (row) => !row.name.trim() || !row.domain.trim(),
                  )
                }
              >
                {saving && <LoaderCircle className="size-4 animate-spin" />}{" "}
                {t("projects.setupReview.continue")}
              </Button>
            </div>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  );
}
