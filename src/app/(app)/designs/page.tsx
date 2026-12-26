import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Designs from "@/services/app/page/designs";

export const metadata = buildMetadata({ title: "디자인", description: "디자인별 담당 아티스트와 시술 가격을 확인하고 상담이나 시술을 예약하세요.", path: "/designs" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Designs />
    </Suspense>
  );
}
