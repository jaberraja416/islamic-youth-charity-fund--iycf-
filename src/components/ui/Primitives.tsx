import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react';
import { ArrowRight } from 'lucide-react';

export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#14532D" />
      <path
        d="M20 8.5C15.8 11.2 13 15.1 13 19.8V30.5H17.5V23.2C17.5 21.8 18.6 20.7 20 20.7C21.4 20.7 22.5 21.8 22.5 23.2V30.5H27V19.8C27 15.1 24.2 11.2 20 8.5Z"
        fill="#FBF9F5"
      />
      <circle cx="20" cy="14.5" r="1.8" fill="#14532D" />
    </svg>
  );
}

interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'tinted' | 'highlight';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
}

const CARD_VARIANTS: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'bg-white border border-[#E5DFD3] text-[#1C1917]',
  tinted: 'bg-[#F5F1E8] border border-[#E5DFD3] text-[#1C1917]',
  highlight: 'bg-[#14532D] border border-[#14532D] text-white',
};

const CARD_PADDING: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-5 sm:p-7',
};

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
}: CardProps) {
  return (
    <div
      className={`rounded-2xl ${CARD_VARIANTS[variant]} ${CARD_PADDING[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  rightSlot?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}

export function SectionHeader({
  kicker,
  title,
  subtitle,
  actionLabel,
  onAction,
  rightSlot,
  as = 'h2',
  className = '',
}: SectionHeaderProps) {
  const HeadingTag = as;
  const headingClass =
    as === 'h1'
      ? 'font-serif text-[28px] sm:text-[34px] lg:text-[38px] font-semibold tracking-tight text-[#1C1917] leading-[1.18]'
      : 'font-serif text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#1C1917] leading-[1.22]';

  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-4 ${className}`}
    >
      <div className="space-y-1.5 max-w-2xl">
        {kicker && (
          <p className="text-[12px] sm:text-[13px] font-semibold uppercase tracking-wider text-[#78350F]">
            {kicker}
          </p>
        )}
        <HeadingTag className={headingClass}>{title}</HeadingTag>
        {subtitle && (
          <p className="text-[15px] sm:text-[16px] text-[#44403C] leading-relaxed pt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      {rightSlot && <div className="shrink-0 self-start md:self-auto">{rightSlot}</div>}

      {!rightSlot && actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-[14px] sm:text-[15px] font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'md' | 'lg';
  fullWidth?: boolean;
}

const BUTTON_VARIANTS: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#14532D] text-white hover:bg-[#166534] border border-[#14532D]',
  secondary: 'bg-white text-[#1C1917] hover:bg-[#F5F1E8] border border-[#D6CFC2]',
  outline: 'bg-[#F5F1E8] text-[#14532D] hover:bg-[#EBE6DF] border border-[#14532D]/30',
  ghost: 'bg-transparent text-[#44403C] hover:text-[#14532D] hover:bg-[#F5F1E8] border border-transparent',
};

const BUTTON_SIZES: Record<NonNullable<ButtonProps['size']>, string> = {
  md: 'min-h-[46px] px-5 py-2.5 text-[14px]',
  lg: 'min-h-[48px] px-6 py-3 text-[15px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
}

export function SegmentedTabs<T extends string>({
  items,
  activeId,
  onChange,
  ariaLabel,
  fullWidth = false,
  className = '',
}: {
  items: SegmentedTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl overflow-x-auto max-w-full ${
        fullWidth ? 'w-full grid' : ''
      } ${className}`}
      style={fullWidth ? { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` } : undefined}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`min-h-[42px] px-4 py-2 text-[13px] sm:text-[14px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-[#1C1917] shadow-sm font-semibold'
                : 'text-[#44403C] hover:text-[#1C1917]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-[13px] font-semibold text-[#292524] mb-1.5"
    >
      {children}
    </label>
  );
}

export function TextInput({
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full min-h-[46px] px-3.5 py-2.5 text-[15px] text-[#1C1917] placeholder:text-[#78716C] bg-[#FBF9F5] border border-[#D6CFC2] rounded-xl focus:outline-none focus:border-[#14532D] transition-colors ${className}`}
      {...props}
    />
  );
}

export function SelectInput({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`w-full min-h-[46px] px-3.5 py-2.5 text-[15px] text-[#1C1917] bg-[#FBF9F5] border border-[#D6CFC2] rounded-xl focus:outline-none focus:border-[#14532D] transition-colors ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function SkeletonBlock({ className = 'h-6 w-full' }: { className?: string }) {
  return <div className={`animate-pulse bg-[#EBE6DF] rounded-xl ${className}`} aria-hidden="true" />;
}
