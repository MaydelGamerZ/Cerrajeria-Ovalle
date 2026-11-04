"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useState } from "react";

// The bitting of this key spells the year the shop opened: 1-9-8-0.
const BITTING = [1, 9, 8, 0];
const BLADE_TOP = 104;
const BLADE_BOTTOM = 172;
const CUT_START = 262;
const CUT_PITCH = 72;
const CUT_END = CUT_START + CUT_PITCH * BITTING.length;
const TIP_X = 618;

function buildBlade(cut: boolean) {
  const bottom: string[] = [`236,${BLADE_BOTTOM}`];
  BITTING.forEach((digit, index) => {
    const cx = CUT_START + CUT_PITCH * index + CUT_PITCH / 2;
    const depth = cut ? 10 + digit * 5 : 0;
    const y = BLADE_BOTTOM - depth;
    bottom.push(
      `${cx - 30},${BLADE_BOTTOM}`,
      `${cx - 9},${y}`,
      `${cx + 9},${y}`,
      `${cx + 30},${BLADE_BOTTOM}`,
    );
  });
  bottom.push(`${CUT_END + 28},${BLADE_BOTTOM}`, "592,152", `${TIP_X},130`);
  return `M236,${BLADE_TOP} L586,${BLADE_TOP} L${TIP_X},130 L${bottom
    .reverse()
    .join(" L")} Z`;
}

const CUT_PATH = buildBlade(true);
const BLANK_PATH = buildBlade(false);

export default function KeyCut() {
  const reduce = useReducedMotion();
  const cutterX = useMotionValue(reduce ? TIP_X : 230);
  const cutWidth = useTransform(cutterX, (x) => Math.max(0, x - 200));
  const blankX = useTransform(cutterX, (x) => x);
  const toolOffset = useTransform(cutterX, (x) => x - 230);
  const [done, setDone] = useState(Boolean(reduce));

  useEffect(() => {
    if (reduce) {
      cutterX.set(TIP_X);
      setDone(true);
      return;
    }
    const controls = animate(cutterX, [230, CUT_END + 30], {
      duration: 2.4,
      delay: 0.5,
      ease: [0.45, 0, 0.3, 1],
      onComplete: () => {
        cutterX.set(TIP_X + 10);
        setDone(true);
      },
    });
    return () => controls.stop();
  }, [cutterX, reduce]);

  return (
    <figure className="keycut">
      <svg
        viewBox="0 0 660 280"
        role="img"
        aria-labelledby="keycut-title"
        className="keycut-svg"
      >
        <title id="keycut-title">
          Llave automotriz de latón recién cortada
        </title>
        <defs>
          <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F1D58A" />
            <stop offset="0.45" stopColor="#D4A33C" />
            <stop offset="1" stopColor="#93661A" />
          </linearGradient>
          <linearGradient id="brass-blank" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E6CB86" />
            <stop offset="1" stopColor="#A98236" />
          </linearGradient>
          <linearGradient id="glint" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="clip-cut">
            <motion.rect x={200} y={0} height={280} width={cutWidth} />
          </clipPath>
          <clipPath id="clip-blank">
            <motion.rect x={blankX} y={0} width={660} height={280} />
          </clipPath>
          <clipPath id="clip-key">
            <circle cx="112" cy="138" r="94" />
            <rect x="186" y="96" width="56" height="84" rx="6" />
            <path d={CUT_PATH} />
          </clipPath>
        </defs>

        {/* Bow */}
        <path
          fillRule="evenodd"
          fill="url(#brass)"
          d="M112 44a94 94 0 1 1 0 188a94 94 0 1 1 0-188Zm-38 70a24 24 0 1 0 0 48a24 24 0 1 0 0-48Z"
        />
        <circle
          cx="112"
          cy="138"
          r="78"
          fill="none"
          stroke="#7A5512"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
        <text
          x="140"
          y="143"
          textAnchor="middle"
          className="keycut-stamp"
          fill="#6E4C10"
          fillOpacity="0.65"
        >
          OVALLE
        </text>
        {/* Shoulder */}
        <rect x="186" y="96" width="56" height="84" rx="6" fill="url(#brass)" />

        {/* Uncut blank, shrinking as the cutter passes */}
        <g clipPath="url(#clip-blank)">
          <path d={BLANK_PATH} fill="url(#brass-blank)" />
        </g>
        {/* Cut blade */}
        <g clipPath="url(#clip-cut)">
          <path d={CUT_PATH} fill="url(#brass)" />
          <path
            d="M248 126 L572 126"
            stroke="#6E4C10"
            strokeOpacity="0.45"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>

        {/* Cutting wheel */}
        {!done && (
          <motion.g style={{ x: toolOffset }}>
            <g transform="translate(230 216)">
              <motion.g
                animate={{ rotate: 360 }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  duration: 0.35,
                  ease: "linear",
                }}
              >
                <circle r="40" fill="#5D6A72" />
                <circle
                  r="40"
                  fill="none"
                  stroke="#C9D2D7"
                  strokeWidth="6"
                  strokeDasharray="4 5"
                />
                <circle r="8" fill="#2A353C" />
              </motion.g>
            </g>
          </motion.g>
        )}

        {/* Shavings */}
        {!done && (
          <motion.g style={{ x: toolOffset }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.circle
                key={i}
                r={2 + (i % 2)}
                cx={236 + i * 3}
                fill="#E7C26A"
                initial={{ cy: 176, opacity: 1 }}
                animate={{ cy: [176, 236 + i * 6], opacity: [1, 0] }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  duration: 0.5 + i * 0.08,
                  delay: i * 0.09,
                }}
              />
            ))}
          </motion.g>
        )}

        {/* Glint once the key is finished */}
        {done && !reduce && (
          <g clipPath="url(#clip-key)">
            <motion.rect
              y="30"
              width="90"
              height="220"
              fill="url(#glint)"
              initial={{ x: -120 }}
              animate={{ x: 700 }}
              transition={{ duration: 1.1, ease: "easeInOut", delay: 0.15 }}
            />
          </g>
        )}
      </svg>
      <figcaption className="keycut-caption">
        Los cortes de esta llave marcan 1-9-8-0, el año en que abrimos.
      </figcaption>
    </figure>
  );
}
