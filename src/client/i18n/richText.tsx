import * as React from "react";
import {
  interpolateTemplate,
  resolveTemplateForLocale,
  useLocale,
} from "./core";
import type {
  TranslationKey,
  TranslationParamNames,
  TranslationParams,
} from "./types";

export type RichTextRenderer = (children: React.ReactNode) => React.ReactNode;

type RichTextBaseProps<K extends TranslationKey> = {
  id: K;
  components?: Record<string, RichTextRenderer>;
};

export type RichTextProps<K extends TranslationKey = TranslationKey> = [
  TranslationParamNames<K>,
] extends [never]
  ? RichTextBaseProps<K> & { values?: undefined }
  : RichTextBaseProps<K> & { values: TranslationParams<K> };

function findClosingTag(
  template: string,
  tagName: string,
  searchFrom: number,
): { closeStart: number; closeEnd: number } | null {
  const pattern = /<\/?([a-zA-Z][a-zA-Z0-9_-]*)>/g;
  pattern.lastIndex = searchFrom;
  let depth = 1;
  for (;;) {
    const match = pattern.exec(template);
    if (!match) return null;
    if (match[1] !== tagName) continue;
    depth += match[0].startsWith("</") ? -1 : 1;
    if (depth === 0) {
      return {
        closeStart: match.index,
        closeEnd: match.index + match[0].length,
      };
    }
  }
}

function parseRichText(
  template: string,
  components: Readonly<Record<string, RichTextRenderer>> | undefined,
  values: Readonly<Record<string, unknown>> | undefined,
  keyPrefix: string,
): React.ReactNode[] {
  if (!components) {
    return [interpolateTemplate(template, values)];
  }

  const openPattern = /<([a-zA-Z][a-zA-Z0-9_-]*)>/g;
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let fragmentIndex = 0;

  for (;;) {
    const match = openPattern.exec(template);
    if (!match) break;
    const tagName = match[1];
    if (!tagName || !Object.hasOwn(components, tagName)) {
      continue;
    }
    const renderer = components[tagName];
    if (typeof renderer !== "function") {
      continue;
    }
    const openStart = match.index;
    const openEnd = openStart + match[0].length;
    const closing = findClosingTag(template, tagName, openEnd);
    if (!closing) {
      // Unclosed tag stays plain text; keep scanning after it for any valid tags.
      continue;
    }

    if (openStart > cursor) {
      nodes.push(
        interpolateTemplate(template.slice(cursor, openStart), values),
      );
    }

    const inner = template.slice(openEnd, closing.closeStart);
    const childNodes = parseRichText(
      inner,
      components,
      values,
      `${keyPrefix}-${fragmentIndex}`,
    );
    const renderedChildren =
      childNodes.length === 1 ? childNodes[0] : childNodes;
    nodes.push(
      <React.Fragment key={`${keyPrefix}-${fragmentIndex}`}>
        {renderer(renderedChildren)}
      </React.Fragment>,
    );

    fragmentIndex += 1;
    cursor = closing.closeEnd;
    openPattern.lastIndex = closing.closeEnd;
  }

  if (cursor < template.length) {
    nodes.push(interpolateTemplate(template.slice(cursor), values));
  }

  return nodes;
}

export function RichText<K extends TranslationKey>(
  props: RichTextProps<K>,
): React.ReactElement {
  const { locale } = useLocale();
  const template = resolveTemplateForLocale(locale, props.id);
  const values: Readonly<Record<string, unknown>> | undefined =
    "values" in props ? props.values : undefined;

  return <>{parseRichText(template, props.components, values, props.id)}</>;
}
