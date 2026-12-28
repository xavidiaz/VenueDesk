import type { ReactNode } from "react";
import { useSwipeAction } from "../hooks/useSwipeAction";

interface SwipeableCardProps {
  children: ReactNode;
  rightLabel?: string;
  leftLabel?: string;
  onSwipeRight?: () => Promise<void>;
  onSwipeLeft?: () => Promise<void>;
  onClick?: () => void;
  className?: string;
  "data-testid"?: string;
}

export default function SwipeableCard({
  children,
  rightLabel,
  leftLabel,
  onSwipeRight,
  onSwipeLeft,
  onClick,
  className = "",
  ...rest
}: SwipeableCardProps) {
  const swipe = useSwipeAction({
    onSwipeRight,
    onSwipeLeft,
    threshold: 0.4,
  });

  // Don't fire onClick if we were swiping
  const handleClick = () => {
    if (!swipe.swiping && swipe.offset === 0 && onClick) {
      onClick();
    }
  };

  return (
    <div
      className="swipe-card-wrapper"
      data-testid={rest["data-testid"]}
    >
      {/* Action strips behind the card */}
      {swipe.direction === "right" && rightLabel && (
        <div className="swipe-strip swipe-strip-right">
          <span>✓ {rightLabel}</span>
        </div>
      )}
      {swipe.direction === "left" && leftLabel && (
        <div className="swipe-strip swipe-strip-left">
          <span>✗ {leftLabel}</span>
        </div>
      )}

      {/* The card itself, translates with swipe */}
      <div
        className={`${className} ${swipe.swiping ? "" : "swipe-card-spring"} ${swipe.busy ? "opacity-50" : ""}`}
        style={{
          transform: `translateX(${swipe.offset}px)`,
          touchAction: "pan-y",
          userSelect: "none",
        }}
        onPointerDown={swipe.onPointerDown}
        onPointerMove={swipe.onPointerMove}
        onPointerUp={swipe.onPointerUp}
        onPointerCancel={swipe.onPointerCancel}
        onContextMenu={swipe.onContextMenu}
        onClick={handleClick}
      >
        {children}
      </div>
    </div>
  );
}
