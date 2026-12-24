const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

const baseConfig = {
  agentRules: false, // next dev가 개인용 AGENTS.md에 내용을 끼워 넣지 않게 한다
  experimental: {
    agentUpgrade: false,
    optimizeCss: true, // Tailwind CSS 최적화
    staticGenerationMaxConcurrency: 1, // optimizeCss의 critters는 페이지를 동시에 처리하면 인라인 CSS를 빠뜨린다
  },
  images: {
    unoptimized: true, // 정적 export는 기본 이미지 최적화를 지원하지 않는다
  },
};

// 정적 export에는 rewrites·redirects가 적용되지 않아 개발 서버에서만 켠다.
const devConfig = {
  ...baseConfig,
  async rewrites() {
    const target = process.env.API_PROXY_TARGET;
    return target ? [{ source: "/api/:path*", destination: `${target}/api/:path*` }] : [];
  },
  async redirects() {
    // 클랜 관리 진입 시 기본 메뉴(업로드 권한 관리)로 이동. 모든 클랜 메뉴 경로 뎁스 통일.
    // 배포에는 public/_redirects의 같은 규칙이 쓰인다.
    return [{ source: "/clan", destination: "/clan/upload", permanent: false }];
  },
};

module.exports = (phase) =>
  phase === PHASE_DEVELOPMENT_SERVER ? devConfig : { ...baseConfig, output: "export" };
