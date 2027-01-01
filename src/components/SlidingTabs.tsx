import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface SlidingTabOption<T extends string> {
  id: T;
  label: string;
}

interface SlidingTabsProps<T extends string> {
  options: SlidingTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  inactiveClassName?: string;
  activeTextClassName?: string;
  indicatorClassName?: string;
  buttonClassName?: string;
  containerClassName?: string;
}

export function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  inactiveClassName = 'text-[#073F35] hover:bg-[#e2f1eb]/70',
  activeTextClassName = 'text-white',
  indicatorClassName = 'bg-[#073F35] shadow-sm',
  buttonClassName = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-medium',
  containerClassName = 'flex flex-wrap items-center gap-2',
}: SlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({ left: 0, top: 0, width: 0, height: 0, ready: false });

  const updateIndicator = () => {
    const container = containerRef.current;
    const activeBtn = btnRefs.current[value];
    if (!container || !activeBtn) {
      setIndicator((prev) => ({ ...prev, ready: false }));
      return;
    }
    setIndicator({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    updateIndicator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, options.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const onResize = () => updateIndicator();
    window.addEventListener('resize', onResize, { passive: true });
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(onResize);
      observer.observe(container);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, options.length]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative ${containerClassName}`}
    >
      {indicator.ready && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 rounded-lg bmc-tab-indicator ${indicatorClassName}`}
          style={{
            width: `${indicator.width}px`,
            height: `${indicator.height}px`,
            transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
          }}
        />
      )}
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              btnRefs.current[opt.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${buttonClassName} ${
              active ? activeTextClassName : inactiveClassName
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
