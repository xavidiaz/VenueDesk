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
  isPending?: boolean;
  fireAndForget?: boolean;
  animationClass?: string;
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
  isPending = false,
  fireAndForget = false,
  animationClass,
  ...rest
}: SwipeableCardProps) {
  const swipe = useSwipeAction({
    onSwipeRight,
    onSwipeLeft,
    threshold: 0.4,
    fireAndForget,
  });

  // Don't fire onClick right after a drag (ref survives React re-renders)
  const handleClick = () => {
    if (swipe.didSwipe.current) return;
    if (onClick) onClick();
  };

  const showRight = rightLabel && swipe.offset > 0;
  const showLeft = leftLabel && swipe.offset < 0;

  return (
    <div
      className="swipe-card-wrapper"
      data-testid={rest["data-testid"]}
    >
      {showRight && (
        <div className="swipe-strip swipe-strip-right">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{rightLabel}</span>
        </div>
      )}
      {showLeft && (
        <div className="swipe-strip swipe-strip-left">
          <span>{leftLabel}</span>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </div>
      )}

      <div
        className={`${className} ${animationClass ?? ""} ${swipe.swiping ? "" : "swipe-card-spring"} ${swipe.busy || isPending ? "opacity-50" : ""} ${isPending ? "pointer-events-none" : ""}`}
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
