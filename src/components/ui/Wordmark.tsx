interface WordmarkProps {
  className?: string;
  title?: string;
}

/** GMOK 글자 로고. 색은 text-* 클래스(currentColor)로 정한다. */
const Wordmark = ({ className = "h-[22px] text-surface-heading", title }: WordmarkProps) => (
  // 로고 SVG가 44KB라 번들에 넣지 않고 정적 파일을 마스크로 칠해 토큰 색을 입힌다.
  <span
    role={title ? "img" : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : true}
    className={`inline-block aspect-[2009/417] bg-current [mask:url(/images/gmok-wordmark.svg)_center/contain_no-repeat] ${className}`}
  />
);

export default Wordmark;
