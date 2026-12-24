/** @jest-environment node */
import { sliceRoflForUpload } from "./rofl";

const HEADER = 288;
const MB = 1024 * 1024;

const roflOf = (payload: number, metadata: string, writtenLength = metadata.length) => {
  const length = new ArrayBuffer(4);
  new DataView(length).setUint32(0, writtenLength, true);
  return new File(["h".repeat(HEADER), "p".repeat(payload), metadata, length], "game.rofl", {
    lastModified: 1000,
  });
};

it("재생용 데이터만 빼고 헤더·메타데이터·길이를 남긴다", async () => {
  const sliced = await sliceRoflForUpload(roflOf(5000, '{"stats":1}'));

  const bytes = Buffer.from(await sliced.arrayBuffer());
  expect(bytes.subarray(0, HEADER).toString()).toBe("h".repeat(HEADER));
  expect(bytes.subarray(HEADER, -4).toString()).toBe('{"stats":1}');
  expect(bytes.readUInt32LE(bytes.length - 4)).toBe(11);
  expect(sliced).toMatchObject({ name: "game.rofl", lastModified: 1000 });
});

it.each([
  ["길이가 0인", roflOf(5000, "meta", 0)],
  ["길이가 파일보다 큰", roflOf(5000, "meta", 6000)],
  ["길이가 상한을 넘는", roflOf(9 * MB, "meta", 8 * MB + 1)],
  ["헤더보다 짧은", new File(["short"], "game.rofl")],
])("%s 파일은 원본을 그대로 보낸다", async (_name, file) => {
  expect(await sliceRoflForUpload(file)).toBe(file);
});
