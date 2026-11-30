import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { AlertTriangle, ExternalLink, Info } from "lucide-react";
import { AppBanner } from "@/client/layout/AppBanner";
import { dataforseoHelpLinkOptions } from "@/client/navigation/items";
import { RichText, useI18n } from "@/client/i18n";
import { isEveryAppClientAuthMode } from "@/lib/auth-mode";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";

function SeoApiStatusBanners({
  shouldShowSeoApiWarning,
  seoApiKeyStatusError,
}: {
  shouldShowSeoApiWarning: boolean;
  seoApiKeyStatusError: boolean;
}) {
  const icon = <AlertTriangle className="size-4 shrink-0" />;
  const components = {
    code: (children: ReactNode) => <code>{children}</code>,
    link: (children: ReactNode) => (
      <Link
        {...dataforseoHelpLinkOptions}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {children}
      </Link>
    ),
  };

  return (
    <>
      {shouldShowSeoApiWarning ? (
        <AppBanner variant="warning" icon={icon}>
          {isEveryAppClientAuthMode() ? (
            <RichText
              id="nav.banner.seoSetupEveryApp"
              components={components}
            />
          ) : (
            <RichText
              id="nav.banner.seoSetupDirect"
              components={{ link: components.link }}
            />
          )}
        </AppBanner>
      ) : null}

      {seoApiKeyStatusError ? (
        <AppBanner variant="info" icon={icon}>
          <RichText
            id="nav.banner.seoVerifyFailed"
            components={{ link: components.link }}
          />
        </AppBanner>
      ) : null}
    </>
  );
}

const DOCKER_MOVE_URL =
  "https://github.com/every-app/open-seo/blob/main/docs/SELF_HOSTING_DOCKER.md#move-from-the-old-docker-image";
const DOCKER_MOVE_DISMISSED_KEY = "openseo:docker-move-dismissed";

// The old single-container Docker image builds the app at startup with this
// flag set (deploy/docker/Dockerfile), so only its users see the notice.
function LegacyDockerBanner() {
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(DOCKER_MOVE_DISMISSED_KEY) === "1",
  );
  if (import.meta.env.VITE_OPENSEO_LEGACY_DOCKER !== "true" || dismissed) {
    return null;
  }
  return (
    <AppBanner variant="info" icon={<Info className="size-4 shrink-0" />}>
      <RichText
        id="nav.banner.legacyDocker"
        components={{
          link: (children) => (
            <a
              href={DOCKER_MOVE_URL}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {children}
            </a>
          ),
          dismiss: (children) => (
            <button
              type="button"
              className="font-medium text-primary underline-offset-4 hover:underline"
              onClick={() => {
                localStorage.setItem(DOCKER_MOVE_DISMISSED_KEY, "1");
                setDismissed(true);
              }}
            >
              {children}
            </button>
          ),
        }}
      />
    </AppBanner>
  );
}

function MissingSeoSetupModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const everyApp = isEveryAppClientAuthMode();
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader className="flex-row items-start gap-3 text-left">
          <div className="rounded-full bg-warning/20 p-2 text-warning">
            <AlertTriangle className="size-5" />
          </div>
          <div className="space-y-2">
            <DialogTitle>
              {t(
                everyApp
                  ? "nav.seoSetupModal.titleEveryApp"
                  : "nav.seoSetupModal.titleDirect",
              )}
            </DialogTitle>
            <DialogDescription>
              {everyApp ? (
                <RichText
                  id="nav.seoSetupModal.descriptionEveryApp"
                  components={{
                    code: (children) => <code>{children}</code>,
                  }}
                />
              ) : (
                t("nav.seoSetupModal.descriptionDirect")
              )}
            </DialogDescription>
          </div>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            {t("common.actions.dismiss")}
          </Button>
          <Button
            nativeButton={false}
            render={<Link {...dataforseoHelpLinkOptions} onClick={onClose} />}
          >
            {t("nav.seoSetupModal.openGuide")}
            <ExternalLink className="size-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { LegacyDockerBanner, MissingSeoSetupModal, SeoApiStatusBanners };
