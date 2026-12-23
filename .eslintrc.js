// 규칙을 다시 적으면 airbnb의 금지 목록이 통째로 바뀌므로 원래 목록에 더한다.
const [, ...airbnbRestrictedSyntax] = require("eslint-config-airbnb-base/rules/style").rules[
  "no-restricted-syntax"
];

const restrictedSyntax = [
  ...airbnbRestrictedSyntax,
  {
    selector:
      "Property[key.name='staleTime'] > :matches(Literal[value!=0], BinaryExpression).value",
    message: "staleTime에 숫자를 직접 적지 말고 src/constants/staleTime.ts의 STALE_TIME을 쓰세요.",
  },
];

module.exports = {
  // 저장소 안에 만든 worktree에서 바깥 폴더의 설정까지 읽지 않게 한다
  root: true,
  env: {
    browser: true,
    es2021: true,
  },
  extends: [
    "airbnb",
    "airbnb-typescript",
    "airbnb/hooks",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended",
    "next/core-web-vitals",
  ],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    tsconfigRootDir: __dirname,
    project: ["./tsconfig.json"],
  },
  ignorePatterns: [".eslintrc.js", "playwright-report/", "test-results/"],
  plugins: ["@typescript-eslint", "react", "jsx-a11y", "prettier"],
  rules: {
    "react/react-in-jsx-scope": "off",
    "import/prefer-default-export": "off", // Named export
    "react/jsx-props-no-spreading": "off", // Prop spreading 허용
    "react/require-default-props": "off", // Default props 강제 안 함
    "react/function-component-definition": ["error", { namedComponents: "arrow-function" }], // 함수형 컴포넌트는 화살표 함수 사용
    "@typescript-eslint/no-unused-vars": ["error"], // 사용하지 않는 변수 경고
    "prettier/prettier": ["error", { endOfLine: "auto" }], // Prettier 규칙 적용
    // Next 12의 next/link는 자식 <a>에 href를 런타임에 주입한다. 소스의 <a>에는 href가 없어
    // 기본 noHref 검사에 걸리고, href를 직접 쓰면 no-html-link-for-pages에 걸린다. 그 결과
    // <Link><span> 패턴으로 우회하게 되는데, 이러면 href 없는 span만 렌더돼 크롤러가 내부
    // 링크를 따라갈 수 없다. noHref만 끄고 <Link><a> 패턴을 쓴다.
    "jsx-a11y/anchor-is-valid": ["error", { aspects: ["invalidHref", "preferButton"] }],
    "no-restricted-syntax": ["error", ...restrictedSyntax],
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "lodash",
            message: 'lodash 전체가 번들에 들어갑니다. "lodash/debounce"처럼 함수별로 가져오세요.',
          },
        ],
      },
    ],
  },
  overrides: [
    {
      // airbnb의 허용 목록은 *.spec.ts만 다뤄 Playwright 설정·fixture 파일이 빠진다
      files: ["*.config.ts", "e2e/**"],
      rules: { "import/no-extraneous-dependencies": ["error", { devDependencies: true }] },
    },
    {
      files: ["src/services/**/*.ts"],
      rules: {
        "no-restricted-syntax": [
          "error",
          ...restrictedSyntax,
          {
            selector: "CatchClause ReturnStatement",
            message:
              "서비스 함수가 에러를 값으로 반환하면 React Query가 성공으로 봅니다. 에러를 그대로 던지세요.",
          },
        ],
      },
    },
  ],
  settings: {
    "import/resolver": {
      typescript: {
        project: "./tsconfig.json",
      },
    },
  },
};
