import {
  dateLabel,
  dateTimeLabel,
  dayIndexOf,
  dayTimeLabel,
  parseTime,
  relativeDay,
  sortDays,
  timeOf,
  timeOptions,
  todayIndex,
  toIso,
  untilLabel,
} from "./recruitTime";

const at = (kst: string) => new Date(`${kst}+09:00`);
const NOW = at("2026-12-16T20:00:00").getTime();
const TODAY = todayIndex(NOW);

describe("KST 날짜 계산", () => {
  it("UTC로는 전날이어도 KST 날짜로 센다", () => {
    expect(dayIndexOf("2026-12-15T15:00:00.000Z")).toBe(TODAY);
    expect(dayIndexOf("2026-12-15T14:59:59.000Z")).toBe(TODAY - 1);
    expect(timeOf("2026-12-15T15:00:00.000Z")).toBe("00:00");
  });

  it("날짜 번호와 시각을 ISO로 바꾸고 되돌려도 같다", () => {
    const iso = toIso(TODAY, "21:30");
    expect(iso).toBe("2026-12-16T12:30:00.000Z");
    expect(dayIndexOf(iso)).toBe(TODAY);
    expect(timeOf(iso)).toBe("21:30");
  });

  it("날짜와 시각을 화면 문구로 바꾼다", () => {
    expect(dateLabel(TODAY)).toBe("12월 16일 (수)");
    expect(dateLabel(TODAY + 16)).toBe("1월 1일 (금)");
    expect(dateTimeLabel("2026-12-16T04:12:00.000Z")).toBe("12월 16일 13:12");
    expect(dayTimeLabel("2026-12-17T12:00:00.000Z", NOW)).toBe("내일 21:00");
  });

  it.each([
    [0, "오늘"],
    [1, "내일"],
    [2, "2일 뒤"],
    [-1, "어제"],
    [-3, "3일 전"],
  ])("오늘에서 %i일 차이면 %s", (diff, label) => {
    expect(relativeDay(TODAY + diff, NOW)).toBe(label);
  });
});

describe("untilLabel", () => {
  it.each([
    ["2026-12-16T20:00:00", "시작 시각 지남"],
    ["2026-12-16T20:00:01", "1분 뒤"],
    ["2026-12-16T20:59:00", "59분 뒤"],
    ["2026-12-16T21:00:00", "1시간 뒤"],
    ["2026-12-17T19:59:00", "23시간 뒤"],
    ["2026-12-17T20:00:00", "1일 뒤"],
  ])("%s 시작이면 %s", (start, label) => {
    expect(untilLabel(at(start).toISOString(), NOW)).toBe(label);
  });
});

describe("parseTime", () => {
  it.each([
    ["2130", "21:30"],
    ["930", "09:30"],
    ["21:30", "21:30"],
    ["21시 30분", "21:30"],
    ["21시", "21:00"],
    [" 9 ", "09:00"],
    ["0", "00:00"],
  ])("%p은 %s로 읽는다", (text, time) => {
    expect(parseTime(text)).toBe(time);
  });

  it.each(["", "24:00", "2160", "저녁 9시", "21:30:00", "12345"])("%p은 시각이 아니다", (text) => {
    expect(parseTime(text)).toBeNull();
  });
});

it("30분 단위가 아닌 저장된 시각도 목록에 순서대로 끼운다", () => {
  expect(timeOptions()).toHaveLength(48);
  expect(timeOptions("21:30")).toHaveLength(48);
  const options = timeOptions("21:10");
  expect(options.slice(options.indexOf("21:00"), options.indexOf("21:30") + 1)).toEqual([
    "21:00",
    "21:10",
    "21:30",
  ]);
});

it("요일을 월요일부터 정렬한다", () => {
  expect(sortDays(["SUN", "MON", "FRI"])).toEqual(["MON", "FRI", "SUN"]);
});
