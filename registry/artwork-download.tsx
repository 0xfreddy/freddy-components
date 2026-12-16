import type { ComponentPropsWithoutRef, ReactNode } from "react";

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
  durationMs = 500,
  className = "",
  ...props
}: ArtworkDownloadProps) {
  const classes = `group/artwork relative isolate inline-grid cursor-pointer place-items-stretch overflow-hidden whitespace-nowrap rounded-full border-0 bg-[radial-gradient(ellipse_at_30%_-30%,#727b7b,#080e12_85%)] py-3 text-sm font-medium text-white no-underline shadow-[inset_0_1px_3px_#ffffff75,0_5px_12px_#07111b35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 disabled:cursor-default disabled:opacity-50 ${className}`;
  const duration = { transitionDuration: `${Math.max(0, durationMs)}ms` };
  const content = (
    <>
      <span
        aria-hidden="true"
        style={duration}
        className="pointer-events-none absolute inset-0 bg-slate-900 opacity-0 transition-opacity group-hover/artwork:opacity-100 group-focus-visible/artwork:opacity-100 group-disabled/artwork:opacity-0 motion-reduce:transition-none"
      >
        {artwork && (
          <img
            src={artwork}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-45"
          />
        )}
      </span>
      <span
        style={duration}
        className="relative col-start-1 row-start-1 px-5 flex justify-center items-center gap-2 transition-transform group-hover/artwork:translate-x-[180%] group-focus-visible/artwork:translate-x-[180%] group-disabled/artwork:translate-x-0 motion-reduce:transition-none"
      >
        {icon && <span aria-hidden="true">{icon}</span>}
        {label}
      </span>
      <span
        aria-hidden="true"
        style={duration}
        className="relative col-start-1 row-start-1 px-5 grid place-items-center -translate-x-[180%] text-xs transition-transform group-hover/artwork:translate-x-0 group-focus-visible/artwork:translate-x-0 group-disabled/artwork:-translate-x-[180%] motion-reduce:transition-none"
      >
        {hoverLabel}
      </span>
    </>
  );
  if (props.href !== undefined)
    return (
      <a {...props} className={classes}>
        {content}
      </a>
    );
  return (
    <button type="button" {...props} className={classes}>
      {content}
    </button>
  );
}
