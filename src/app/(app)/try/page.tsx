import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Try from "@/services/app/page/try";

export const metadata = buildMetadata({ title: "네일 미리보기", description: "피부 톤별 손 사진에서 네일 디자인과 색상, 모양, 길이를 바꿔 보세요.", path: "/try" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Try />
    </Suspense>
  );
}
