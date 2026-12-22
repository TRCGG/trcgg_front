import { RiotLinkView, SubAccountView } from "@/data/types/me";
import MyPageCard from "@/features/mypage/MyPageCard";

interface Props {
  subAccounts: SubAccountView[];
  riotLink: RiotLinkView | null;
}

const emptyText = (riotLink: RiotLinkView | null) => {
  if (!riotLink) return "롤 계정을 연동하면 부계정이 보여요.";
  if (!riotLink.playerCode) return "연동한 계정의 내전 기록이 확인되면 부계정이 보여요.";
  return "이 클랜에 등록된 부계정이 없어요.";
};

const SubAccountCard = ({ subAccounts, riotLink }: Props) => (
  <MyPageCard
    titleId="mypage-sub-accounts"
    title={
      <>
        부계정
        <span className="ml-1 font-normal text-surface-muted">{subAccounts.length}</span>
      </>
    }
    footer={
      <p className="text-[13px] text-surface-muted">
        부계정 등록·삭제는 클랜 관리자에게 요청해 주세요.
      </p>
    }
  >
    {subAccounts.length > 0 ? (
      <ul className="text-sm">
        {subAccounts.map((account, index) => (
          <li
            key={`${account.riotName}#${account.riotTag}`}
            className="flex h-[52px] items-center gap-3 border-t border-surface-rowLine"
          >
            <span aria-hidden="true" className="w-[22px] text-[13px] text-surface-muted">
              {index + 1}
            </span>
            <span className="min-w-0 truncate">
              <span className="font-medium text-surface-heading">{account.riotName}</span>
              <span className="ml-1 text-surface-muted">#{account.riotTag}</span>
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="border-t border-surface-rowLine py-7 text-center text-sm text-surface-muted">
        {emptyText(riotLink)}
      </p>
    )}
  </MyPageCard>
);

export default SubAccountCard;
