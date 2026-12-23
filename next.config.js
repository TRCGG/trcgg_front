module.exports = {
  experimental: {
    optimizeCss: true, // Tailwind CSS 최적화
  },
  images: {
    unoptimized: true, // next export는 기본 이미지 최적화를 지원하지 않는다
    domains: ["ddragon.leagueoflegends.com", "cdn.discordapp.com"], // 외부 이미지 도메인
  },
  async rewrites() {
    const target = process.env.API_PROXY_TARGET;
    return target ? [{ source: "/api/:path*", destination: `${target}/api/:path*` }] : [];
  },
  async redirects() {
    // 클랜 관리 진입 시 기본 메뉴(업로드 권한 관리)로 이동. 모든 클랜 메뉴 경로 뎁스 통일.
    // 정적 배포에는 적용되지 않으므로 public/_redirects에도 같은 규칙이 있다.
    return [{ source: "/clan", destination: "/clan/upload", permanent: false }];
  },
};
