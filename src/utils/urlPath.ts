const decodeSegment = (segment: string): string => {
  try {
    return decodeURIComponent(segment);
  } catch {
    // `%`만 적힌 주소처럼 풀 수 없으면 적힌 그대로 쓴다.
    return segment;
  }
};

export const parsePathParams = (
  pattern: string,
  pathname: string
): Partial<Record<string, string>> => {
  const segments = pathname.split("/");
  const params: Partial<Record<string, string>> = {};
  pattern.split("/").forEach((part, i) => {
    if (part.startsWith("[") && segments[i]) params[part.slice(1, -1)] = decodeSegment(segments[i]);
  });
  return params;
};

/** 지금 주소의 경로·쿼리·해시. 이벤트 처리 함수처럼 브라우저에서만 도는 곳에서 부른다. */
export const currentPath = (): string => {
  const { pathname, search, hash } = window.location;
  return `${pathname}${search}${hash}`;
};

/** 지금 주소에서 쿼리 일부만 바꾼 경로. null이면 그 쿼리를 지운다. */
export const currentPathWithQuery = (changes: Record<string, string | null>): string => {
  const params = new URLSearchParams(window.location.search);
  Object.entries(changes).forEach(([key, value]) => {
    if (value === null) params.delete(key);
    else params.set(key, value);
  });
  const query = params.toString();
  return `${window.location.pathname}${query ? `?${query}` : ""}`;
};
