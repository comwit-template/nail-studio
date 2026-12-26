import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Artists from "@/services/app/page/artists";

export const metadata = buildMetadata({ title: "아티스트", description: "디자인별 담당 아티스트와 시술 가격을 확인하고 상담이나 시술을 예약하세요.", path: "/artists" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Artists />
    </Suspense>
  );
}
