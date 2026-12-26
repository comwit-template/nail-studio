import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Services from "@/services/app/page/services";

export const metadata = buildMetadata({ title: "시술과 가격", description: "젤 네일과 손발 케어, 추가 시술의 가격과 소요 시간을 확인해 보세요.", path: "/services" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Services />
    </Suspense>
  );
}
