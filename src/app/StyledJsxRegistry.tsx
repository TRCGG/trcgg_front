"use client";

import { ReactNode, useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
// next가 쓰는 것과 같은 사본이어야 해서 따로 설치하지 않는다.
// eslint-disable-next-line import/no-extraneous-dependencies
import { StyleRegistry, createStyleRegistry } from "styled-jsx";

/** app 라우터는 styled-jsx의 스타일을 정적 HTML에 넣어 주지 않아 직접 넣는다. */
const StyledJsxRegistry = ({ children }: { children: ReactNode }) => {
  const [registry] = useState(() => createStyleRegistry());

  useServerInsertedHTML(() => {
    const styles = registry.styles();
    registry.flush();
    return styles;
  });

  return <StyleRegistry registry={registry}>{children}</StyleRegistry>;
};

export default StyledJsxRegistry;
