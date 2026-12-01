import { useId, useState } from "react";
import { Field, FieldLabel } from "@/client/components/ui/field";
import { Input } from "@/client/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { useI18n } from "@/client/i18n";
import { AI_TOPIC_MAX_LENGTH } from "@/types/schemas/ai-visibility";

/** Picks a saved topic or names a new one. */
export function TopicField({
  topics,
  value,
  onChange,
}: {
  topics: string[];
  value: string;
  onChange: (topic: string) => void;
}) {
  const { t } = useI18n();
  const topicId = useId();
  // Kept separately so typing a saved topic's name doesn't hide the input.
  const [creating, setCreating] = useState(!topics.includes(value));
  const items = [
    ...topics.map((name) => ({ value: name, label: name })),
    { value: "", label: t("aiVisibilitySetup.topic.newTopic") },
  ];
  return (
    <>
      {topics.length > 0 && (
        <Field>
          <FieldLabel>{t("aiVisibilitySetup.topic.label")}</FieldLabel>
          <Select
            items={items}
            value={creating ? "" : value}
            onValueChange={(name) => {
              setCreating(!name);
              onChange(name ?? "");
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label={t("aiVisibilitySetup.topic.label")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      )}
      {creating && (
        <Field>
          <FieldLabel htmlFor={topicId}>
            {t("aiVisibilitySetup.topic.nameLabel")}
          </FieldLabel>
          <Input
            id={topicId}
            required
            maxLength={AI_TOPIC_MAX_LENGTH}
            placeholder={t("aiVisibilitySetup.topic.placeholder")}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </Field>
      )}
    </>
  );
}
