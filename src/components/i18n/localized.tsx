"use client";

import { Children, createElement, type ComponentProps, type ComponentPropsWithRef, type JSX } from "react";
import NextLink from "next/link";
import NextImage, { type ImageProps } from "next/image";
import { useTranslator } from "./locale-provider";
import { useCms, useCmsResolver } from "@/components/cms/provider";

function translatedAttributes<T extends object>(props: T, t: (text: string) => string): T {
  const result = { ...props } as Record<string, unknown>;
  for (const name of ["aria-label", "aria-description", "alt", "title", "placeholder"]) {
    if (typeof result[name] === "string") result[name] = t(result[name]);
  }
  return result as T;
}
function safeHref(value: string) {
  return !/[\\\r\n]/.test(value) && /^(\/(?!\/)|https?:\/\/|tel:|mailto:|#|\?)/.test(value) ? value : "#";
}
function useManagedProps<T extends object>(props: T) {
  const result = translatedAttributes(props, useTranslator()) as Record<string, unknown>;
  const resolve = useCmsResolver();
  const { links } = useCms();
  for (const key of ["src", "poster"]) if (typeof result[key] === "string") result[key] = resolve(result[key]);
  if (typeof result.href === "string") result.href = safeHref(links[result.href] || result.href);
  return result as T;
}

export function Localized<T extends Extract<keyof JSX.IntrinsicElements, string>>({ as, ...props }: { as: T } & ComponentPropsWithRef<T>) {
  return createElement(as, useManagedProps(props));
}

export function LocalizedLink({ children, ...props }: ComponentProps<typeof NextLink>) {
  const t = useTranslator();
  const { links } = useCms();
  const replacement = typeof props.href === "string" ? links[props.href] : undefined;
  const href = typeof props.href === "string" ? safeHref(replacement || props.href) : props.href;
  return <NextLink {...translatedAttributes(props, t)} href={href}>{Children.map(children, child => typeof child === "string" ? t(child) : child)}</NextLink>;
}

export function LocalizedImage(props: ImageProps) {
  const t = useTranslator();
  const resolve = useCmsResolver();
  const { media } = useCms();
  const source = typeof props.src === "string" ? props.src : undefined;
  return <NextImage {...translatedAttributes(props, t)} src={source ? resolve(source) : props.src} alt={source && media[source]?.alt ? media[source].alt! : t(props.alt)} />;
}
