import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function iconProps(props: IconProps) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...props,
  };
}

export function BrandMark(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M4 15.5 12 4l8 11.5" />
      <path d="M7.5 15.5h9" />
      <path d="M9.5 19.5h5" />
    </svg>
  );
}

export function DashboardIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" />
      <rect x="13.5" y="3.5" width="7" height="12" rx="1.8" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" />
      <rect x="13.5" y="18" width="7" height="2.5" rx="1.2" />
    </svg>
  );
}

export function TransactionsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M5 8h12" />
      <path d="m13 5 4 3-4 3" />
      <path d="M19 16H7" />
      <path d="m11 13-4 3 4 3" />
    </svg>
  );
}

export function RecurrencesIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M6 5.5h8.5" />
      <path d="m13 3 3.5 2.5L13 8" />
      <path d="M18 18.5H9.5" />
      <path d="m11 16-3.5 2.5L11 21" />
      <path d="M7.5 8.5a5.5 5.5 0 0 1 9 1.7" />
      <path d="M16.5 15.5a5.5 5.5 0 0 1-9-1.7" />
    </svg>
  );
}

export function AccountsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <rect x="3.5" y="6" width="17" height="12" rx="2.5" />
      <path d="M3.5 10h17" />
      <path d="M16.5 14h1" />
    </svg>
  );
}

export function BudgetsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M4 20V8" />
      <path d="M10 20V4" />
      <path d="M16 20v-9" />
      <path d="M22 20v-5" />
    </svg>
  );
}

export function CardsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.8" />
      <path d="M3.5 10h17" />
      <path d="M7.2 15.2h3.3" />
      <path d="M14.8 15.2h2.2" />
    </svg>
  );
}

export function GoalsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 7.5v9" />
      <path d="M7.5 12h9" />
    </svg>
  );
}

export function DebtsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M6 7.5h12" />
      <path d="M6 12h12" />
      <path d="M6 16.5h7" />
      <path d="m15.5 15 2.5 1.5L20.5 13" />
    </svg>
  );
}

export function PlannerIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M8 3.5v3" />
      <path d="M16 3.5v3" />
      <path d="M4 10h16" />
      <path d="M8 14h3" />
    </svg>
  );
}

export function ReportsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M5 19V9" />
      <path d="M10.5 19V5" />
      <path d="M16 19v-8" />
      <path d="M21 19V7" />
    </svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 4.2v2" />
      <path d="M12 17.8v2" />
      <path d="m19.1 7.3-1.5 1.2" />
      <path d="m6.4 15.5-1.5 1.2" />
      <path d="M4.2 12h2" />
      <path d="M17.8 12h2" />
      <path d="m17.6 15.5 1.5 1.2" />
      <path d="m4.9 7.3 1.5 1.2" />
    </svg>
  );
}
