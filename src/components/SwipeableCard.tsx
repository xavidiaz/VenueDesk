import type { ReactNode } from "react";
import { useRef } from "react";
import { useSwipeAction } from "../hooks/useSwipeAction";

interface SwipeableCardProps {
  children: ReactNode;
  /** Label for right swipe action strip (e.g. "Confirm", "Played") */
  rightLabel?: string;
  /** Label for left swipe action strip (e.g. "Cancel") */
  leftLabel?: string;
  /** Called on right swipe past threshold */
  onSwipeRight?: () => Promise<void>;
  /** Called on left swipe past threshold */
  onSwipeLeft?: () => Promise<void>;
  /** Click handler (tap without swipe) */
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
  const cardRef = useRef<HTMLDivElement>(null);
  const swipe = useSwipeAction({
    onSwipeRight,
    onSwipeLeft,
    threshold: 0.4,
  });

  const handleTouchEnd = (e: React.TouchEvent) => {
    const width = cardRef.current?.offsetWidth ?? 400;
    swipe.onTouchEnd(e, width);
  };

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
        ref={cardRef}
        className={`${className} ${swipe.swiping ? "" : "swipe-card-spring"} ${swipe.busy ? "opacity-50" : ""}`}
        style={{ transform: `translateX(${swipe.offset}px)` }}
        onTouchStart={swipe.onTouchStart}
        onTouchMove={swipe.onTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleClick}
      >
        {children}
      </div>
    </div>
  );
}
