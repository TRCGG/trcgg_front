import { ApiError } from "@/services/apiError";
import { diffPostForm, failMessage, PostSnapshot, toSnapshot, validatePostForm } from "./postForm";

const original: PostSnapshot = { category: "faq", title: "제목", content: "본문", sortOrder: 3 };
const form = { category: original.category, title: "제목", content: "본문" };

describe("validatePostForm", () => {
  it("빈 제목과 본문을 막는다", () => {
    expect(Object.keys(validatePostForm({ ...form, title: " ", content: "\n" }))).toEqual([
      "title",
      "content",
    ]);
    expect(validatePostForm(form)).toEqual({});
  });

  it("제목은 앞뒤 공백을 빼고 200자, 본문은 10,000자까지 받는다", () => {
    expect(
      validatePostForm({ ...form, title: ` ${"가".repeat(200)} `, content: "가".repeat(10_000) })
    ).toEqual({});
    expect(validatePostForm({ ...form, title: "가".repeat(201) }).title).toContain("200자");
    expect(validatePostForm({ ...form, content: "가".repeat(10_001) }).content).toContain("10,000");
  });
});

describe("diffPostForm", () => {
  it("바뀐 것이 없으면 비어 있다", () => {
    expect(diffPostForm({ ...form, title: " 제목 " }, original)).toEqual({});
  });

  it("바뀐 칸만 보낸다", () => {
    expect(diffPostForm({ ...form, content: "새 본문" }, original)).toEqual({ content: "새 본문" });
  });

  it("분류를 옮기면 순서를 비워 새 분류의 맨 뒤에 붙인다", () => {
    expect(diffPostForm({ ...form, category: "guide" }, original)).toEqual({
      category: "guide",
      sortOrder: null,
    });
  });
});

it("새 글은 순서 없이 저장한다", () => {
  expect(toSnapshot(form).sortOrder).toBeNull();
});

describe("failMessage", () => {
  it("이미지 확정 실패는 다시 붙여넣을 이미지를 알 수 있게 서버 문구를 보여 준다", () => {
    const message = "Uploaded image expired: posts/a.webp";
    expect(failMessage(new ApiError(400, null, message), "저장")).toBe(message);
  });

  it("권한·삭제·그 밖의 실패를 구분한다", () => {
    expect(failMessage(new ApiError(403, null, ""), "저장")).toBe("관리 권한이 없습니다.");
    expect(failMessage(new ApiError(404, null, ""), "저장")).toBe("이미 삭제된 글입니다.");
    expect(failMessage(new Error("x"), "저장")).toContain("저장하지 못했습니다");
  });
});
