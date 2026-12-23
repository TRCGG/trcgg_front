import { makeDetail } from "@/testUtils/recruit";
import {
  autoScheduleTitle,
  autoTitle,
  editRecruitForm,
  newRecruitForm,
  recruitTimeError,
  scheduleForm,
  toRecruitInput,
  toScheduleInput,
} from "./recruitFormState";
import { todayIndex } from "./recruitTime";

const at = (kst: string) => new Date(`${kst}+09:00`).getTime();
const NOW = at("2026-12-16T20:00:00");
const TODAY = todayIndex(NOW);

describe("새 모집", () => {
  it("저녁 9시 전이면 오늘, 지났으면 내일 저녁 9시로 시작한다", () => {
    expect(newRecruitForm(NOW)).toMatchObject({ startDay: TODAY, startTime: "21:00" });
    expect(newRecruitForm(at("2026-12-16T21:00:00")).startDay).toBe(TODAY + 1);
  });

  it("제목을 비우면 시간과 유형으로 제목을 짓는다", () => {
    const form = newRecruitForm(NOW);
    expect(toRecruitInput({ ...form, title: "  " }, null).title).toBe("수요일 21:00 내전");
    expect(autoTitle({ ...form, startMode: "MOBASI", recruitType: "ARAM" })).toBe("모바시 칼바람");
    expect(toRecruitInput({ ...form, title: " 연습 " }, null).title).toBe("연습");
  });

  it("유형에 맞지 않는 규칙은 null로 보낸다", () => {
    const form = newRecruitForm(NOW);
    expect(toRecruitInput(form, null)).toMatchObject({
      positionMode: "LANE",
      series: "BO3",
      banPick: "FEARLESS",
      customSize: 10,
      aramSize: null,
    });
    const empty = { positionMode: null, series: null, banPick: null, customSize: null };
    expect(toRecruitInput({ ...form, recruitType: "FLEX" }, null)).toMatchObject({
      ...empty,
      aramSize: null,
    });
    expect(toRecruitInput({ ...form, recruitType: "ARAM", aramSize: 10 }, null)).toMatchObject({
      ...empty,
      aramSize: 10,
    });
  });

  it("모바시는 시작 시간이 없고, 종료 시간을 고르지 않으면 서버에 맡긴다", () => {
    const form = { ...newRecruitForm(NOW), startMode: "MOBASI" as const };
    expect(toRecruitInput(form, null)).toMatchObject({ startDate: null, closeDate: null });
    expect(toRecruitInput({ ...form, closeDay: TODAY }, null).closeDate).toBe(
      "2026-12-16T14:30:00.000Z"
    );
  });

  it("상품 칸에 공백만 있으면 null로 보낸다", () => {
    const form = { ...newRecruitForm(NOW), prizeGiver: " ", prizeItem: " 치킨 " };
    expect(toRecruitInput(form, null)).toMatchObject({ prizeGiver: null, prizeItem: "치킨" });
  });
});

describe("모집 수정", () => {
  it("고치지 않은 시작 시각은 초까지 원래 값을 그대로 보낸다", () => {
    const original = makeDetail({ startDate: "2026-12-16T12:00:37.000Z" });
    const form = editRecruitForm(original, NOW);
    expect(toRecruitInput(form, original).startDate).toBe("2026-12-16T12:00:37.000Z");
    expect(toRecruitInput({ ...form, startTime: "22:00" }, original).startDate).toBe(
      "2026-12-16T13:00:00.000Z"
    );
  });

  it("자동으로 붙은 제목이면 비워 두어 시간을 바꿀 때 제목도 바뀐다", () => {
    const original = makeDetail({ title: "수요일 21:00 내전" });
    const form = editRecruitForm(original, NOW);
    expect(form.title).toBe("");
    expect(toRecruitInput({ ...form, startDay: TODAY + 1 }, original).title).toBe(
      "목요일 21:00 내전"
    );
  });

  it("직접 지은 제목은 남긴다", () => {
    expect(editRecruitForm(makeDetail({ title: "송년 내전" }), NOW).title).toBe("송년 내전");
  });

  it("모바시는 저장된 종료 시각을 그대로 보낸다", () => {
    const original = makeDetail({
      startMode: "MOBASI",
      startDate: null,
      closeDate: "2026-12-16T14:10:05.000Z",
    });
    const form = editRecruitForm(original, NOW);
    expect(form).toMatchObject({ closeDay: TODAY, closeTime: "23:10" });
    expect(toRecruitInput(form, original).closeDate).toBe("2026-12-16T14:10:05.000Z");
  });
});

describe("recruitTimeError", () => {
  const form = newRecruitForm(NOW);

  it("앞으로 7일 안의 시간이면 오류가 없다", () => {
    expect(recruitTimeError(form, null, NOW)).toBeNull();
    expect(recruitTimeError({ ...form, startDay: TODAY + 6 }, null, NOW)).toBeNull();
  });

  it("7일 뒤부터는 고를 수 없다", () => {
    expect(recruitTimeError({ ...form, startDay: TODAY + 7 }, null, NOW)).toContain("7일 안");
  });

  it("지난 시작·종료 시간은 막는다", () => {
    expect(recruitTimeError({ ...form, startTime: "20:00" }, null, NOW)).toContain("시작 시간");
    expect(
      recruitTimeError(
        { ...form, startMode: "MOBASI", closeDay: TODAY, closeTime: "19:00" },
        null,
        NOW
      )
    ).toContain("종료 시간");
  });

  it("이미 시작한 모집도 시작 시간을 건드리지 않으면 저장할 수 있다", () => {
    const original = makeDetail({ startDate: "2026-12-16T10:00:00.000Z" });
    expect(recruitTimeError(editRecruitForm(original, NOW), original, NOW)).toBeNull();
  });
});

describe("정기 내전", () => {
  it("고른 요일로 제목을 짓는다", () => {
    expect(autoScheduleTitle([])).toBe("정기 내전");
    expect(autoScheduleTitle(["FRI", "MON"])).toBe("월·금요일 정기 내전");
    expect(autoScheduleTitle(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"])).toBe(
      "매일 정기 내전"
    );
  });

  it("요일을 월요일부터 정렬해 보낸다", () => {
    const form = { ...scheduleForm(null), days: ["SUN" as const, "TUE" as const] };
    expect(toScheduleInput(form)).toMatchObject({
      title: "화·일요일 정기 내전",
      days: ["TUE", "SUN"],
      startTime: "21:00",
    });
  });
});
