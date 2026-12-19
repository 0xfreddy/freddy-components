import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";

import s from "./artwork-download.module.css";

type Base = {
  label: string;
  hoverLabel: string;
  artwork?: string;
  icon?: ReactNode;
  durationMs?: number;
};
export type ArtworkDownloadProps = Base &
  (
    | ({ href: string } & Omit<
        ComponentPropsWithoutRef<"a">,
        "children" | "href"
      >)
    | ({ href?: never } & Omit<ComponentPropsWithoutRef<"button">, "children">)
  );

export function ArtworkDownload({
  label,
  hoverLabel,
  artwork,
  icon,
  durationMs = 450,
  className = "",
  style,
  ...props
}: ArtworkDownloadProps) {
  const classes = s.button + " " + className;
  const timing = {
    "--travel": Math.max(0, durationMs) + "ms",
    "--fade": Math.max(0, durationMs * 350 / 450) + "ms",
    ...style,
  } as CSSProperties;
  const content = (
    <>
      {icon && <span className={s.icon} aria-hidden="true">{icon}</span>}
      <span className={s.label}>{label}</span>
      <span className={s.art} aria-hidden="true">
        {artwork && <img src={artwork} alt="" loading="lazy" />}
        <span>{hoverLabel}</span>
      </span>
    </>
  );
  if (props.href !== undefined)
    return (
      <a {...props} className={classes} style={timing}>
        {content}
      </a>
    );
  return (
    <button type="button" {...props} className={classes} style={timing}>
      {content}
    </button>
  );
}
