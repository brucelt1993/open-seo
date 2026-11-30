import type { EnMessages } from "./messages/en";

export const SUPPORTED_LOCALES = ["en", "zh-CN"] as const;

export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export type TranslationKey = keyof EnMessages;

export type TranslationParamValue = string | number;

type ExtractParamNames<S extends string> =
  S extends `${string}{${infer Param}}${infer Rest}`
    ? Param | ExtractParamNames<Rest>
    : never;

export type TranslationParamNames<K extends TranslationKey> = ExtractParamNames<
  EnMessages[K]
>;

export type TranslationParams<K extends TranslationKey> = [
  TranslationParamNames<K>,
] extends [never]
  ? Record<string, never>
  : Record<TranslationParamNames<K>, TranslationParamValue>;

export type TranslationParamsArgs<K extends TranslationKey> = [
  TranslationParamNames<K>,
] extends [never]
  ? []
  : [params: Record<TranslationParamNames<K>, TranslationParamValue>];
