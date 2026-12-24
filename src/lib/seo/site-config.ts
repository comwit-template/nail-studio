/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "오발레",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 매장 정보를 따른다. */
  wordmark: "OVALE",
  title: "오발레 OVALE | 네일 스튜디오 예약",
  description: "디자인과 색, 모양과 길이를 손끝에 먼저 올려 보세요. 고른 그대로, 그 시간이 통째로 비는 시각에 예약을 신청할 수 있어요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
