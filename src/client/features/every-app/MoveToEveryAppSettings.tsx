import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { SectionHeader } from "@/client/components/PageHeader";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { Progress } from "@/client/components/ui/progress";
import { organizationContextQueryOptions } from "@/client/features/team/organizationQueries";
import { CommandBlock } from "@/client/features/help/SecretHelpPage";
import { Step } from "@/client/features/every-app/Step";
import {
  pluralKey,
  RichText,
  useI18n,
  type TranslationKey,
} from "@/client/i18n";
import { hasOrgPermission } from "@/lib/org-permissions";
import {
  MovePhase,
  runMove,
  type MoveState,
} from "@/client/features/every-app/runEveryAppMove";
import { parseTransferCode } from "@/shared/every-app-transfer";

enum GatewayPath {
  SetUp = "set-up",
  Existing = "existing",
}

/** Settings → Move to Every App, on self-hosted installs, for owners. */
export function MoveToEveryAppSettings() {
  const { t } = useI18n();
  const { data: organization } = useQuery(organizationContextQueryOptions());
  const [open, setOpen] = useState(false);
  if (
    !organization ||
    !hasOrgPermission(organization.role, { organization: ["delete"] })
  ) {
    return null;
  }
  return (
    <section className="space-y-3">
      <SectionHeader title={t("settings.everyApp.title")} />
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-sm">{t("settings.everyApp.move.title")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            <RichText
              id="settings.everyApp.move.description"
              components={{
                link: (children) => (
                  <a
                    className="text-primary underline-offset-4 hover:underline"
                    href="https://everyapp.com/docs/apps/openseo"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {children}
                  </a>
                ),
              }}
            />
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          {t("settings.everyApp.move.title")}
        </Button>
      </div>
      {open ? <MoveDialog onClose={() => setOpen(false)} /> : null}
    </section>
  );
}

function MoveDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [path, setPath] = useState(GatewayPath.SetUp);
  const [state, setState] = useState<MoveState>({ status: "idle" });
  const stopped = useRef(false);
  const moving = state.status === "moving";

  const close = () => {
    stopped.current = true;
    onClose();
  };

  return (
    <Dialog
      open
      // A click outside or Escape mustn't stop a move halfway.
      onOpenChange={(next) => {
        if (!next && !moving) close();
      }}
    >
      <DialogContent className="grid-cols-1 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("settings.everyApp.move.title")}</DialogTitle>
          <DialogDescription>
            {t("settings.everyApp.move.dialogDescription")}
          </DialogDescription>
        </DialogHeader>
        {state.status === "moving" ? (
          <MoveProgress state={state} />
        ) : state.status === "done" ? (
          <MoveDone origin={state.origin} />
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-sm font-medium">
                {t("settings.everyApp.move.question")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  aria-pressed={path === GatewayPath.SetUp}
                  className="aria-pressed:border-primary aria-pressed:bg-primary/10"
                  onClick={() => setPath(GatewayPath.SetUp)}
                >
                  {t("settings.everyApp.move.setUpGateway")}
                </Button>
                <Button
                  variant="outline"
                  aria-pressed={path === GatewayPath.Existing}
                  className="aria-pressed:border-primary aria-pressed:bg-primary/10"
                  onClick={() => setPath(GatewayPath.Existing)}
                >
                  {t("settings.everyApp.move.haveGateway")}
                </Button>
              </div>
            </div>
            {path === GatewayPath.SetUp ? (
              <GatewaySetupSteps
                onReady={() => setPath(GatewayPath.Existing)}
              />
            ) : (
              <MoveSteps
                failure={state.status === "failed" ? state.message : null}
                onMove={(code) => {
                  stopped.current = false;
                  void runMove(code, setState, stopped);
                }}
              />
            )}
          </>
        )}
        <DialogFooter>
          <Button
            variant={state.status === "done" ? "default" : "ghost"}
            onClick={close}
          >
            {state.status === "done"
              ? t("common.actions.done")
              : moving
                ? t("settings.everyApp.move.stop")
                : t("common.actions.cancel")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function GatewaySetupSteps({ onReady }: { onReady: () => void }) {
  const { t } = useI18n();
  return (
    <ol className="space-y-4">
      <Step number={1} title={t("settings.everyApp.move.setupStep1")}>
        <CommandBlock command="npm install -g everyapp@latest" />
      </Step>
      <Step number={2} title={t("settings.everyApp.move.setupStep2")}>
        <CommandBlock command="everyapp setup" />
        <p className="text-sm text-muted-foreground">
          <RichText
            id="settings.everyApp.move.setupStep2Hint"
            components={{
              link: (children) => (
                <a
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  href="https://dash.cloudflare.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  {children}
                </a>
              ),
            }}
          />
        </p>
      </Step>
      <li>
        <Button variant="outline" onClick={onReady}>
          {t("settings.everyApp.move.gatewayReady")}
        </Button>
      </li>
    </ol>
  );
}

function MoveSteps({
  failure,
  onMove,
}: {
  failure: string | null;
  onMove: (code: string) => void;
}) {
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const codeIsValid = parseTransferCode(code) !== null;

  return (
    <ol className="space-y-4">
      <Step number={1} title={t("settings.everyApp.move.installStep")}>
        <CommandBlock command="everyapp install https://github.com/every-app/open-seo" />
      </Step>
      <Step number={2} title={t("settings.everyApp.move.codeStep")}>
        <p className="text-sm text-muted-foreground">
          {t("settings.everyApp.move.codeStepHint")}
        </p>
      </Step>
      <Step number={3} title={t("settings.everyApp.move.pasteStep")}>
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (codeIsValid) onMove(code);
          }}
        >
          <Label htmlFor="every-app-transfer-code" className="sr-only">
            {t("settings.everyApp.move.codeLabel")}
          </Label>
          <Input
            id="every-app-transfer-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="https://openseo.yourdomain.com#…"
            autoComplete="off"
            spellCheck={false}
            data-ph-mask
          />
          {failure ? (
            <p className="text-sm text-destructive" role="alert">
              {failure}
            </p>
          ) : null}
          <Button type="submit" disabled={!codeIsValid}>
            {t("settings.everyApp.move.submit")}
          </Button>
        </form>
      </Step>
    </ol>
  );
}

const PHASE_LABEL_KEYS = {
  [MovePhase.Data]: "settings.everyApp.move.phase.data",
  [MovePhase.Chats]: "settings.everyApp.move.phase.chats",
  [MovePhase.Files]: "settings.everyApp.move.phase.files",
} as const satisfies Record<MovePhase, TranslationKey>;

function MoveProgress({
  state,
}: {
  state: Extract<MoveState, { status: "moving" }>;
}) {
  const { t, formatNumber } = useI18n();
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-medium">{t(PHASE_LABEL_KEYS[state.phase])}</span>
        {state.phase === MovePhase.Files ? (
          <span className="text-muted-foreground tabular-nums">
            {t(
              pluralKey(
                state.done,
                "settings.everyApp.move.filesCountOne",
                "settings.everyApp.move.filesCountOther",
              ),
              { count: formatNumber(state.done) },
            )}
          </span>
        ) : null}
      </div>
      <Progress
        value={state.phase === MovePhase.Files ? null : state.done}
        max={Math.max(state.total, 1)}
      />
      <p className="text-sm text-muted-foreground">
        {t("settings.everyApp.move.keepOpen")}
      </p>
    </div>
  );
}

function MoveDone({ origin }: { origin: string }) {
  const { t } = useI18n();
  return (
    <div className="space-y-3 text-sm">
      <p className="font-medium">{t("settings.everyApp.move.doneTitle")}</p>
      <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
        <li>{t("settings.everyApp.move.doneGoogle")}</li>
        <li>{t("settings.everyApp.move.doneCron")}</li>
      </ul>
      <a
        className="inline-block font-medium text-primary underline-offset-4 hover:underline"
        href={origin}
        target="_blank"
        rel="noreferrer"
      >
        {t("settings.everyApp.move.openGateway")}
      </a>
    </div>
  );
}
