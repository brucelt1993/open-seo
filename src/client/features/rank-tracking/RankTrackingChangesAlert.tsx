import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { RichText } from "@/client/i18n";

export function RankTrackingChangesAlert() {
  return (
    <Alert variant="info">
      <Info />
      <AlertDescription className="text-foreground">
        <p>
          <RichText
            id="rankTracking.changesAlert.body"
            components={{
              lead: (children) => (
                <span className="font-medium">{children}</span>
              ),
              link: (children) => (
                <a
                  href="https://openseo.so/blogs/state-of-rank-tracking-november-2026"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-4"
                >
                  {children}
                </a>
              ),
            }}
          />
        </p>
      </AlertDescription>
    </Alert>
  );
}
