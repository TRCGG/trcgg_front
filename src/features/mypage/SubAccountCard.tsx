import { SubAccountView } from "@/data/types/me";
import MyPageCard from "@/features/mypage/MyPageCard";

interface Props {
  subAccounts: SubAccountView[];
  isLinked: boolean;
}

const emptyText = (isLinked: boolean) =>
  isLinked ? "이 클랜에 등록된 부계정이 없어요." : "롤 계정을 연동하면 부계정이 보여요.";

const SubAccountCard = ({ subAccounts, isLinked }: Props) => (
  <MyPageCard
    titleId="mypage-sub-accounts"
    title={
      <>
        부계정
        <span className="ml-1 font-normal text-mypage-muted">{subAccounts.length}</span>
      </>
    }
    footer={
      <p className="text-[13px] text-mypage-muted">
        부계정 등록·삭제는 클랜 관리자에게 요청해 주세요.
      </p>
    }
  >
    {subAccounts.length > 0 ? (
      <ul className="text-sm">
        {subAccounts.map((account, index) => (
          <li
            key={`${account.riotName}#${account.riotTag}`}
            className="flex h-[52px] items-center gap-3 border-t border-mypage-rowLine"
          >
            <span aria-hidden="true" className="w-[22px] text-[13px] text-mypage-muted">
              {index + 1}
            </span>
            <span className="min-w-0 truncate">
              <b className="text-mypage-heading">{account.riotName}</b>
              <span className="ml-1 text-mypage-muted">#{account.riotTag}</span>
            </span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="border-t border-mypage-rowLine py-7 text-center text-sm text-mypage-muted">
        {emptyText(isLinked)}
      </p>
    )}
  </MyPageCard>
);

export default SubAccountCard;
