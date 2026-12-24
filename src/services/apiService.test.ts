import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import demoAdapter from "@/demo/demoAdapter";
import { ApiError } from "./apiError";
import { createApiService, unwrap } from "./apiService";

// 데모 모드의 어댑터 자리를 빌려 실제 요청 없이 응답을 정한다
jest.mock("@/demo/demoMode", () => ({ isDemoMode: () => true }));
jest.mock("@/demo/demoAdapter", () => ({ __esModule: true, default: jest.fn() }));

const adapter = jest.mocked(demoAdapter);
const api = createApiService("http://localhost");

const responseOf = (config: InternalAxiosRequestConfig, status: number, data: unknown) =>
  ({ config, status, data, statusText: "", headers: {} }) as AxiosResponse;

const respond = (status: number, data: unknown) =>
  adapter.mockImplementation(async (config) => {
    const response = responseOf(config, status, data);
    if (status < 400) return response;
    throw new AxiosError("fail", "ERR_BAD_REQUEST", config, null, response);
  });

const failWith = (code: string) =>
  adapter.mockImplementation(async (config) => {
    throw new AxiosError("Network Error", code, config);
  });

const errorOf = async (): Promise<ApiError> => {
  const error = await api.get("/x").catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
};

describe("실패한 요청", () => {
  it("Problem Details의 상태·종류·설명을 남긴다", async () => {
    respond(409, { type: "recruit-full", status: 409, detail: "자리가 없습니다" });
    expect(await errorOf()).toMatchObject({
      status: 409,
      errorType: "recruit-full",
      message: "자리가 없습니다",
      isNetworkError: false,
    });
  });

  it("message가 있으면 detail보다 먼저 쓴다", async () => {
    respond(404, { message: "not found", detail: "x" });
    expect(await errorOf()).toMatchObject({ message: "not found", errorType: null });
  });

  it("본문이 JSON이 아니면 상태 코드로 적는다", async () => {
    respond(502, "<html>");
    expect(await errorOf()).toMatchObject({ status: 502, message: "Error: 502" });
  });

  it("응답이 없거나 시간이 초과되면 네트워크 오류로 본다", async () => {
    failWith("ERR_NETWORK");
    expect(await errorOf()).toMatchObject({ status: 0, isNetworkError: true });
    failWith("ECONNABORTED");
    expect(await errorOf()).toMatchObject({ status: 408, isNetworkError: true });
  });
});

describe("성공한 요청", () => {
  it("로그인 쿠키를 함께 보내고 본문을 돌려준다", async () => {
    respond(200, { data: [1] });
    await expect(api.post("/x", { a: 1 })).resolves.toEqual({ data: [1] });
    expect(adapter.mock.calls[0][0]).toMatchObject({
      method: "post",
      url: "/x",
      withCredentials: true,
      data: '{"a":1}',
    });
  });

  it("204는 null로 돌려준다", async () => {
    respond(204, "");
    await expect(api.delete("/x")).resolves.toBeNull();
  });

  it("봉투에 data가 없으면 undefined 대신 null을 준다", async () => {
    await expect(unwrap(Promise.resolve({ data: 1 }))).resolves.toBe(1);
    await expect(unwrap(Promise.resolve({ data: undefined }))).resolves.toBeNull();
  });
});

it("API 주소가 없으면 바로 알린다", () => {
  expect(() => createApiService("")).toThrow("API base URL");
});
