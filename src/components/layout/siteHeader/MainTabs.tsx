import Link from "next/link";
import { NAV_GROUPS, isGroupActive } from "@/components/layout/navConfig";

interface Props {
  pathname: string;
  /** 모바일 둘째 줄: 15px, 높이 40px */
  compact?: boolean;
}

const MainTabs = ({ pathname, compact = false }: Props) => (
  <nav aria-label="주 메뉴" className="flex h-full items-stretch gap-1">
    {NAV_GROUPS.map((group) => {
      const active = isGroupActive(group, pathname);
      return (
        <Link key={group.label} href={group.href}>
          <a
            aria-current={active ? "page" : undefined}
            className={`relative flex items-center whitespace-nowrap rounded-md px-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueText ${
              compact ? "h-10 text-[15px]" : "h-full text-base"
            } ${
              active
                ? "font-semibold text-surface-heading"
                : "text-surface-subtle hover:text-surface-heading"
            }`}
          >
            {group.label}
            {active && (
              <span
                aria-hidden="true"
                className="absolute inset-x-3 bottom-0 h-0.5 rounded-t-sm bg-surface-heading"
              />
            )}
          </a>
        </Link>
      );
    })}
  </nav>
);

export default MainTabs;
