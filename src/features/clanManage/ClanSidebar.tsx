import Link from "next/link";
import { ACCOUNT_ICON_PROPS, ACCOUNT_MENU_ICONS } from "@/components/ui/accountMenuIcons";
import { CLAN_MENU_SECTIONS } from "./clanMenus";
import { CARD_CLASS } from "./ClanUi";

interface Props {
  activePath: string;
  /** 내 역할 이름(매니저·관리자). 디스코드 메뉴 배지와 같은 getRoleMeta에서 온다. */
  roleLabel: string;
}

const SectionLabel = ({ children }: { children: string }) => (
  <div className="px-3 pb-1.5 pt-4 text-xs text-surface-muted">{children}</div>
);

const ClanSidebar = ({ activePath, roleLabel }: Props) => (
  <aside className={`${CARD_CLASS} hidden w-[232px] shrink-0 p-3 md:block`}>
    <div className="flex items-center gap-2 px-3 pb-3 pt-2">
      <svg {...ACCOUNT_ICON_PROPS} className="h-[18px] w-[18px] text-blueText">
        {ACCOUNT_MENU_ICONS.clan}
      </svg>
      <span className="text-[15px] font-semibold text-surface-heading">클랜 관리</span>
      <span className="ml-auto rounded-full border border-surface-accent bg-surface-accentBg px-2 py-0.5 text-[11px] font-semibold text-surface-accentText">
        {roleLabel}
      </span>
    </div>
    <div className="mx-1 h-px bg-surface-rowLine" />

    <nav aria-label="클랜 관리 메뉴">
      {CLAN_MENU_SECTIONS.map((section) => (
        <div key={section.label} className="flex flex-col gap-0.5">
          <SectionLabel>{section.label}</SectionLabel>
          {section.menus.map((menu) => {
            const active = activePath === menu.href;
            return (
              <Link key={menu.href} href={menu.href}>
                <a
                  aria-current={active ? "page" : undefined}
                  className={`flex h-10 items-center rounded-lg px-3 text-sm transition-colors ${
                    active
                      ? "bg-surface-accentBg font-semibold text-surface-heading"
                      : "text-surface-subtle hover:bg-surface-hoverBg hover:text-surface-heading"
                  }`}
                >
                  {menu.label}
                </a>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  </aside>
);

export default ClanSidebar;
