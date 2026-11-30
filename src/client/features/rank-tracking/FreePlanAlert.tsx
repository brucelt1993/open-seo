import { Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { RichText } from "@/client/i18n";
import { SUBSCRIBE_ROUTE } from "@/shared/billing";

export function FreePlanAlert({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <Alert variant="warning">
      <AlertTriangle />
      <AlertDescription className="text-foreground">
        <p>
          <RichText
            id="rankTracking.freePlanAlert"
            components={{
              link: (children) => (
                <Link
                  to={SUBSCRIBE_ROUTE}
                  search={{ upgrade: true }}
                  className="font-medium underline underline-offset-3"
                >
                  {children}
                </Link>
              ),
            }}
          />
        </p>
      </AlertDescription>
    </Alert>
  );
}
