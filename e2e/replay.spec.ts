import type { Page, Request } from "@playwright/test";
import type { ReplayUploadData } from "@/data/types/replay";
import { envelope, expect, MOCK_GUILD, MOCK_GUILD_KEY, MOCK_USER, path, test } from "./fixtures";

/**
 * 구조만 맞춘 가짜 .rofl을 만든다: [헤더 288B][재생용 페이로드][메타데이터][메타데이터 길이 4B, LE]
 * upload는 앱이 페이로드를 들어내고 실제로 보내야 하는 바이트다.
 */
const makeRofl = (payloadBytes: number) => {
  const header = Buffer.alloc(288);
  header.write("RIOT");
  const payload = Buffer.alloc(payloadBytes, 0xab);
  const metadata = Buffer.from(JSON.stringify({ gameLength: 1800000, statsJson: "[]" }));
  const metadataLength = Buffer.alloc(4);
  metadataLength.writeUInt32LE(metadata.length);

  return {
    original: Buffer.concat([header, payload, metadata, metadataLength]),
    upload: Buffer.concat([header, metadata, metadataLength]),
  };
};

const ROFL = makeRofl(2 * 1024 * 1024);

const roflFile = (name: string) => ({
  name,
  mimeType: "application/octet-stream",
  buffer: ROFL.original,
});

/** multipart 본문에서 필드 이름(name="...")으로 한 파트의 내용을 꺼낸다 */
const multipartField = (request: Request, name: string): Buffer | undefined => {
  const contentType = request.headers()["content-type"] ?? "";
  const boundary = contentType.split("boundary=")[1];
  const body = request.postDataBuffer();
  if (!boundary || !body) return undefined;

  const nameAt = body.indexOf(`name="${name}"`);
  if (nameAt < 0) return undefined;
  const start = body.indexOf("\r\n\r\n", nameAt) + 4;
  const end = body.indexOf(`\r\n--${boundary}`, start);
  return body.subarray(start, end);
};

const mockReplayList = (page: Page) =>
  page.route(path(`/api/replays/${MOCK_GUILD_KEY}`), (route) =>
    route.fulfill({ json: envelope([]) })
  );

const fileInput = (page: Page) => page.locator('input[type="file"]');

test.describe("리플레이 업로드 (비로그인)", () => {
  test("로그인 안내를 보여 주고 파일 선택 영역은 숨긴다", async ({ page }) => {
    await page.goto("/replay");

    await expect(page.getByText("로그인 후 이용해 주세요.")).toBeVisible();
    await expect(fileInput(page)).toHaveCount(0);
  });
});

test.describe("리플레이 업로드 (클랜원)", () => {
  test.use({ auth: "member" });

  test.beforeEach(async ({ page }) => {
    await mockReplayList(page);
    await page.goto("/replay");
  });

  test(".rofl이 아닌 파일은 제외됨으로 표시하고 업로드 대상에서 뺀다", async ({ page }) => {
    await fileInput(page).setInputFiles([
      roflFile("game1.rofl"),
      { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("메모") },
    ]);

    await expect(page.getByText("game1.rofl")).toBeVisible();
    await expect(page.getByText(".rofl 아님")).toBeVisible();
    await expect(page.getByRole("button", { name: "1개 업로드" })).toBeVisible();
  });

  test("빈 파일은 빼고, 이름이 같은 파일은 담지 않았다고 알린다", async ({ page }) => {
    await fileInput(page).setInputFiles([
      roflFile("game1.rofl"),
      { name: "empty.rofl", mimeType: "application/octet-stream", buffer: Buffer.alloc(0) },
    ]);
    await expect(page.getByText("빈 파일")).toBeVisible();
    await expect(page.getByRole("button", { name: "1개 업로드" })).toBeVisible();

    await fileInput(page).setInputFiles([roflFile("game1.rofl")]);
    await expect(page.getByRole("status")).toContainText("1개를 담지 않았습니다: game1.rofl");
    await expect(page.getByRole("button", { name: "1개 업로드" })).toBeVisible();
  });

  test("업로드 요청에는 재생용 페이로드를 들어낸 바이트만 실린다", async ({ page }) => {
    let uploadRequest: Request | undefined;
    await page.route(path("/api/replays/web"), (route) => {
      uploadRequest = route.request();
      const data: ReplayUploadData = {
        succeeded: [{ fileName: "game1.rofl", replayCode: "RPL_000001" }],
        failed: [],
      };
      return route.fulfill({ json: envelope(data) });
    });

    await fileInput(page).setInputFiles(roflFile("game1.rofl"));
    await page.getByRole("button", { name: "1개 업로드" }).click();

    await expect(page.getByText("성공 1")).toBeVisible();

    expect(uploadRequest).toBeDefined();
    const sent = multipartField(uploadRequest!, "files");
    expect(sent?.length).toBe(ROFL.upload.length);
    expect(sent?.equals(ROFL.upload)).toBe(true);
    // 길드 id는 경로와 달리 본문에는 디코딩해서 넣는다
    expect(multipartField(uploadRequest!, "guildId")?.toString()).toBe(MOCK_GUILD.id);
    expect(multipartField(uploadRequest!, "nick")?.toString()).toBe(MOCK_USER.global_name);
  });

  test("이미 등록된 리플레이는 실패 사유를 보여 준다", async ({ page }) => {
    await page.route(path("/api/replays/web"), (route) => {
      const data: ReplayUploadData = {
        succeeded: [],
        failed: [{ fileName: "game1.rofl", reason: "duplicated replay data" }],
      };
      return route.fulfill({ json: envelope(data) });
    });

    await fileInput(page).setInputFiles(roflFile("game1.rofl"));
    await page.getByRole("button", { name: "1개 업로드" }).click();

    await expect(page.getByText("실패 1")).toBeVisible();
    await expect(page.getByText("이미 등록된 리플레이입니다")).toBeVisible();
  });

  test("서버 오류가 나면 안내 문구를 띄우고 파일은 목록에 남겨 다시 시도할 수 있다", async ({
    page,
  }) => {
    await page.route(path("/api/replays/web"), (route) =>
      route.fulfill({ status: 500, json: { title: "Internal Server Error", status: 500 } })
    );

    await fileInput(page).setInputFiles(roflFile("game1.rofl"));
    await page.getByRole("button", { name: "1개 업로드" }).click();

    await expect(
      page.getByText("업로드 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.")
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "1개 업로드" })).toBeEnabled();
  });
});
