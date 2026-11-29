"use client";

import { useId } from "react";
import { Canvas, Linear, Radial, Shadow, glow, url, volume } from "./paint";

/*
 * Tulis postingan (DESIGN.md 7.10): a public post is a sheet pinned on the community board, among
 * the notes of other writers. Empty, your spot is a dashed outline; published, the sheet is filled,
 * pinned and warmly lit with a small seal. Colours are tokens, so it follows the theme.
 */

type NoteProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  tilt: number;
  /** A fill that is a token or a gradient url. */
  fill: string;
  lines: number;
  pin?: number;
};

/** A small note of another writer: paper, a few lines of writing, one pin. */
function Note({ x, y, w, h, tilt, fill, lines, pin = 0.5 }: NoteProps) {
  const rows = Array.from({ length: lines }, (_, i) => y + 12 + i * 8);
  return (
    <g transform={`rotate(${tilt} ${x + w / 2} ${y + h / 2})`}>
      <rect
        x={x + 1.5}
        y={y + 2.5}
        width={w}
        height={h}
        rx={2}
        fill="var(--scene-shadow)"
        opacity={0.22}
      />
      <rect x={x} y={y} width={w} height={h} rx={2} fill={fill} />
      <g stroke="var(--art-wood)" strokeOpacity={0.5} strokeWidth={1.6} strokeLinecap="round">
        {rows.map((row, i) => (
          <path key={row} d={`M${x + 7} ${row} h${w - 14 - (i % 2) * 10}`} />
        ))}
      </g>
      <circle cx={x + w * pin} cy={y + 4} r={2.6} fill="var(--art-flame)" opacity={0.85} />
    </g>
  );
}

/** The writer's own sheet, standing for the post. */
function Sheet({ id, filled }: { id: string; filled: boolean }) {
  const x = 118;
  const y = 34;
  const w = 84;
  const h = 108;
  if (!filled) {
    return (
      <g transform={`rotate(-2 ${x + w / 2} ${y + h / 2})`}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={3}
          fill="var(--art-paper)"
          fillOpacity={0.14}
          stroke="var(--art-paper)"
          strokeOpacity={0.75}
          strokeWidth={1.6}
          strokeDasharray="5 4"
        />
        <g stroke="var(--art-paper)" strokeOpacity={0.4} strokeWidth={2} strokeLinecap="round">
          <path d="M132 58 h34 M132 74 h56 M132 86 h48 M132 98 h54" />
        </g>
      </g>
    );
  }
  return (
    <g transform={`rotate(-2 ${x + w / 2} ${y + h / 2})`}>
      <rect
        x={x + 3}
        y={y + 5}
        width={w}
        height={h}
        rx={3}
        fill="var(--scene-shadow)"
        opacity={0.28}
      />
      <rect x={x} y={y} width={w} height={h} rx={3} fill={url(`${id}-paper`)} />
      <g stroke="var(--art-wood)" strokeOpacity={0.62} strokeLinecap="round">
        <path d="M132 58 h38" strokeWidth={3.4} />
        <path d="M132 74 h58 M132 85 h52 M132 96 h58 M132 107 h40" strokeWidth={1.8} />
      </g>
      <g>
        <circle cx={186} cy={127} r={9} fill="var(--art-flame)" />
        <path
          d="M181.5 127 l3.4 3.4 l6 -6.6"
          stroke="var(--art-paper)"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

/**
 * The community board with the writer's sheet: `published` fills and lights the sheet. Fits its
 * box like the other object drawings (320 × 180).
 */
export function PostBoard({
  published = false,
  className,
}: {
  published?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <Canvas object className={className}>
      <defs>
        <Linear
          id={`${id}-board`}
          list={volume("var(--art-wood-hi)", "var(--art-wood)", "var(--art-wood-lo)")}
        />
        <Linear
          id={`${id}-paper`}
          list={[
            [0, "var(--art-paper)"],
            [1, "var(--art-wood-hi)"],
          ]}
        />
        <Linear
          id={`${id}-pencil`}
          list={[
            [0, "var(--art-moon)"],
            [1, "var(--art-flame)"],
          ]}
        />
        <Radial id={`${id}-glow`} list={glow("var(--art-flame)", 0.5)} />
      </defs>
      <Shadow cx={160} cy={157} rx={126} ry={5} />
      <rect x={28} y={10} width={264} height={142} rx={10} fill={url(`${id}-board`)} />
      <rect
        x={28.8}
        y={10.8}
        width={262.4}
        height={140.4}
        rx={9.4}
        stroke="var(--art-paper)"
        strokeOpacity={0.18}
        strokeWidth={1.6}
      />
      <rect x={34} y={143} width={252} height={7} rx={2} fill="var(--art-wood-lo)" />
      <g transform="translate(0 -14.5) rotate(-4 96 155)">
        <rect x={72} y={152.5} width={44} height={5} rx={1} fill={url(`${id}-pencil`)} />
        <path d="M72 152.5 L62 155 L72 157.5 Z" fill="var(--art-paper)" />
        <path d="M62 155 l3 -0.8 v1.6 Z" fill="var(--art-wood)" />
        <rect x={113} y={152.5} width={5} height={5} rx={1} fill="var(--art-flame)" />
      </g>
      <Note x={48} y={30} w={52} h={44} tilt={-5} fill="var(--art-paper)" lines={3} />
      <Note x={224} y={26} w={50} h={40} tilt={6} fill="var(--art-moon)" lines={3} pin={0.4} />
      <Note x={232} y={88} w={44} h={42} tilt={-3} fill="var(--art-paper)" lines={3} />
      <Note x={52} y={96} w={46} h={38} tilt={4} fill={url(`${id}-paper`)} lines={2} pin={0.6} />
      {published && <circle cx={160} cy={88} r={74} fill={url(`${id}-glow`)} />}
      <Sheet id={id} filled={published} />
      <g>
        <circle cx={159} cy={38} r={5} fill="var(--art-flame)" />
        <circle cx={157.4} cy={36.4} r={1.7} fill="var(--art-moon)" opacity={0.7} />
      </g>
    </Canvas>
  );
}
