import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Designs from "@/services/app/page/designs";

export const metadata = buildMetadata({ title: "디자인", description: "디자인을 고르면 손끝에 올려 보고, 색과 모양, 길이를 바꿔 그대로 예약할 수 있어요.", path: "/designs" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Designs />
    </Suspense>
  );
}
