import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Location from "@/services/app/page/location";

export const metadata = buildMetadata({ title: "오시는 길", description: "지하철과 차로 오는 길, 영업시간, 오시기 전에 볼 안내를 모았어요.", path: "/location" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Location />
    </Suspense>
  );
}
