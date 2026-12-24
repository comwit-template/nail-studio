import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Try from "@/services/app/page/try";

export const metadata = buildMetadata({ title: "손끝에 올려 보기", description: "내 피부 톤과 비슷한 손 위에서 디자인, 색, 모양, 길이를 바꿔 보고 고른 그대로 예약하세요.", path: "/try" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Try />
    </Suspense>
  );
}
