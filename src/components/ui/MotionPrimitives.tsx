"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { Check, AlertCircle, Loader2 } from "lucide-react";

const EXPO_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

// ---------------------------------------------------------------------------
// 1. TOGGLE SQUASH — Tactile spring switch with mid-flight thumb squash
// ---------------------------------------------------------------------------
interface ToggleSquashProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  accent?: "volt" | "emerald" | "cyan";
}

export const ToggleSquash: React.FC<ToggleSquashProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = "md",
  accent = "volt",
}) => {
  const prefersReduced = useReducedMotion();
  const [pulseKey, setPulseKey] = useState(0);

  const trackColors = {
    volt: checked ? "bg-volt border-volt" : "bg-carbon-900 border-hairline-bright",
    emerald: checked ? "bg-status-active border-status-active" : "bg-carbon-900 border-hairline-bright",
    cyan: checked ? "bg-cyan-400 border-cyan-400" : "bg-carbon-900 border-hairline-bright",
  }[accent];

  const trackSize = size === "sm" ? "w-10 h-5.5 p-0.5" : "w-12 h-6.5 p-0.5";
  const thumbSize = size === "sm" ? "w-4 h-4" : "w-5 h-5";

  const handleToggle = () => {
    if (disabled) return;
    setPulseKey((k) => k + 1);
    onChange(!checked);
  };

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label || "Toggle option"}
        disabled={disabled}
        onClick={handleToggle}
        className={`relative inline-flex items-center rounded-full border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-volt/60 disabled:opacity-50 ${trackSize} ${trackColors} ${
          checked ? "justify-end" : "justify-start"
        }`}
        style={{ height: size === "sm" ? "22px" : "26px" }}
      >
        <motion.span
          key={pulseKey}
          layout
          transition={{ type: "spring", stiffness: 540, damping: 28 }}
          animate={
            prefersReduced || pulseKey === 0
              ? { scaleX: 1, scaleY: 1 }
              : {
                  scaleX: [1, 1.36, 0.92, 1],
                  scaleY: [1, 0.74, 1.06, 1],
                }
          }
          className={`rounded-full shadow-md ${thumbSize} ${
            checked ? "bg-carbon-950" : "bg-carbon-300"
          }`}
        />
      </button>

      {(label || description) && (
        <div
          onClick={handleToggle}
          className={`select-none ${disabled ? "opacity-50" : "cursor-pointer"}`}
        >
          {label && <span className="text-xs font-medium text-white block">{label}</span>}
          {description && (
            <span className="text-[11px] text-carbon-400 block">{description}</span>
          )}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. HOLD TO CONFIRM — Press-and-hold tension fill for critical actions
// ---------------------------------------------------------------------------
interface HoldToConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  label: string;
  holdingLabel?: string;
  doneLabel?: string;
  holdDurationMs?: number;
  disabled?: boolean;
  variant?: "danger" | "amber" | "volt";
  className?: string;
  icon?: React.ReactNode;
  title?: string;
}

export const HoldToConfirmButton: React.FC<HoldToConfirmButtonProps> = ({
  onConfirm,
  label,
  holdingLabel = "Hold to confirm...",
  doneLabel = "Confirmed!",
  holdDurationMs = 900,
  disabled = false,
  variant = "danger",
  className = "",
  icon,
  title,
}) => {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const cancelHold = useCallback(() => {
    setIsHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(0);
  }, []);

  const triggerConfirm = useCallback(async () => {
    setIsHolding(false);
    setIsConfirmed(true);
    setProgress(100);
    try {
      await onConfirm();
    } finally {
      setTimeout(() => {
        setIsConfirmed(false);
        setProgress(0);
      }, 900);
    }
  }, [onConfirm]);

  const startHold = useCallback(() => {
    if (disabled || isConfirmed || isHolding) return;
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);
      if (pct >= 100) {
        rafRef.current = null;
        triggerConfirm();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [disabled, isConfirmed, isHolding, holdDurationMs, triggerConfirm]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const styles = {
    danger: {
      base: "bg-carbon-800/90 border-hairline hover:border-rose-500/40 text-carbon-300 hover:text-rose-300",
      fill: "bg-rose-500/35",
      done: "bg-rose-500 text-white border-rose-400",
    },
    amber: {
      base: "bg-carbon-850 border-hairline hover:border-status-expiring/40 text-carbon-300 hover:text-status-expiring",
      fill: "bg-status-expiring/30",
      done: "bg-status-expiring text-carbon-950 border-status-expiring",
    },
    volt: {
      base: "bg-carbon-850 border-hairline hover:border-volt/40 text-carbon-200 hover:text-volt",
      fill: "bg-volt/25",
      done: "bg-volt text-carbon-950 border-volt",
    },
  }[variant];

  return (
    <motion.button
      type="button"
      disabled={disabled}
      title={title || "Press and hold to confirm"}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          cancelHold();
        }
      }}
      animate={{
        scale: isConfirmed ? 1.02 : isHolding ? 0.965 : 1,
      }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      className={`relative overflow-hidden select-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-mono font-medium transition-colors disabled:opacity-50 ${
        isConfirmed ? styles.done : styles.base
      } ${className}`}
    >
      {/* Liquid Hold Fill Layer */}
      <motion.span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 pointer-events-none ${styles.fill}`}
        style={{ width: `${progress}%` }}
        transition={{ duration: 0.05, ease: "linear" }}
      />

      <span className="relative z-10 inline-flex items-center gap-1.5">
        {isConfirmed ? <Check className="w-3.5 h-3.5" /> : icon}
        <span>
          {isConfirmed
            ? doneLabel
            : isHolding
            ? `${holdingLabel} ${Math.round(progress)}%`
            : label}
        </span>
      </span>
    </motion.button>
  );
};

// ---------------------------------------------------------------------------
// 3. MAGNETIC BUTTON — Spring-damped pointer attraction field
// ---------------------------------------------------------------------------
interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  strength?: number;
  children: React.ReactNode;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  strength = 0.28,
  children,
  className = "",
  disabled,
  onClick,
  type = "button",
  title,
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 18, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 280, damping: 18, mass: 0.45 });

  const innerX = useSpring(useMotionValue(0), { stiffness: 280, damping: 18, mass: 0.35 });
  const innerY = useSpring(useMotionValue(0), { stiffness: 280, damping: 18, mass: 0.35 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(offsetX);
    y.set(offsetY);
    innerX.set(offsetX * 0.35);
    innerY.set(offsetY * 0.35);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    innerX.set(0);
    innerY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      title={title}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      className={`relative will-change-transform ${className}`}
      {...(rest as any)}
    >
      <motion.span
        style={prefersReduced ? undefined : { x: innerX, y: innerY }}
        className="inline-flex items-center justify-center gap-1.5"
      >
        {children}
      </motion.span>
    </motion.button>
  );
};

// ---------------------------------------------------------------------------
// 4. TAB PILL GLIDE — Shared-element layoutId spring tab indicator
// ---------------------------------------------------------------------------
export interface TabItem {
  value: string;
  label: string;
  colorClass?: string;
}

interface TabPillGlideProps {
  tabs: TabItem[];
  activeValue: string;
  onChange: (value: string) => void;
  layoutId: string;
  variant?: "volt" | "carbon";
  className?: string;
}

export const TabPillGlide: React.FC<TabPillGlideProps> = ({
  tabs,
  activeValue,
  onChange,
  layoutId,
  variant = "volt",
  className = "",
}) => {
  return (
    <div
      className={`inline-flex items-center gap-1 bg-carbon-900/90 p-1 rounded-xl border border-hairline overflow-x-auto ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === activeValue;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              isActive
                ? variant === "volt"
                  ? "text-carbon-950 font-bold"
                  : "text-white font-bold"
                : "text-carbon-400 hover:text-white"
            }`}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className={`absolute inset-0 rounded-lg ${
                  variant === "volt"
                    ? "bg-volt shadow-sm"
                    : "bg-carbon-700 border border-hairline-bright shadow-sm"
                }`}
              />
            )}
            <span className={`relative z-10 ${!isActive && tab.colorClass ? tab.colorClass : ""}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. SKELETON HANDOFF — Seamless crossfade & settle from skeleton to content
// ---------------------------------------------------------------------------
interface SkeletonHandoffProps {
  isLoading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  handoffKey?: string;
}

export const SkeletonHandoff: React.FC<SkeletonHandoffProps> = ({
  isLoading,
  skeleton,
  children,
  handoffKey = "content",
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isLoading ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.995 }}
          transition={{ duration: 0.16, ease: EXPO_OUT }}
        >
          {skeleton}
        </motion.div>
      ) : (
        <motion.div
          key={handoffKey}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.994 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.26, ease: EXPO_OUT }}
          className="will-change-transform"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ---------------------------------------------------------------------------
// 6. BUTTON TO PROGRESS — Stateful morphing CTA with live progress sweep
// ---------------------------------------------------------------------------
export type ActionButtonState = "idle" | "loading" | "success" | "error";

interface ProgressActionButtonProps {
  status: ActionButtonState;
  idleLabel: string;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  idleIcon?: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}

export const ProgressActionButton: React.FC<ProgressActionButtonProps> = ({
  status,
  idleLabel,
  loadingLabel = "Processing...",
  successLabel = "Done!",
  errorLabel = "Failed",
  idleIcon,
  onClick,
  type = "button",
  disabled = false,
  className = "",
}) => {
  const stateStyles: Record<ActionButtonState, string> = {
    idle: "bg-volt hover:bg-volt-hover text-carbon-950 shadow-volt-glow",
    loading: "bg-carbon-800 text-volt border border-volt/40 cursor-wait",
    success: "bg-status-active text-carbon-950 shadow-md",
    error: "bg-rose-500 text-white",
  };

  return (
    <motion.button
      layout
      type={type}
      disabled={disabled || status === "loading"}
      onClick={onClick}
      whileTap={status === "idle" && !disabled ? { scale: 0.96 } : undefined}
      transition={{ layout: { type: "spring", stiffness: 420, damping: 30 } }}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs font-mono tracking-wider uppercase transition-colors disabled:opacity-55 ${stateStyles[status]} ${className}`}
    >
      {/* Animated progress bar sweep while loading */}
      {status === "loading" && (
        <motion.span
          aria-hidden="true"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ repeat: Infinity, duration: 1.05, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-volt/25 to-transparent pointer-events-none"
        />
      )}

      <AnimatePresence mode="popLayout" initial={false}>
        {status === "idle" && (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: EXPO_OUT }}
            className="relative z-10 inline-flex items-center gap-1.5"
          >
            {idleIcon}
            <span>{idleLabel}</span>
          </motion.span>
        )}

        {status === "loading" && (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: EXPO_OUT }}
            className="relative z-10 inline-flex items-center gap-2"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        )}

        {status === "success" && (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: "spring", stiffness: 520, damping: 22 }}
            className="relative z-10 inline-flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[2.75]" />
            <span>{successLabel}</span>
          </motion.span>
        )}

        {status === "error" && (
          <motion.span
            key="error"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 inline-flex items-center gap-1.5"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{errorLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
