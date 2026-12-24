import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Services from "@/services/app/page/services";

export const metadata = buildMetadata({ title: "시술과 가격", description: "젤과 디자인, 손발 케어의 가격과 걸리는 시간을 보고, 함께 할 시술을 더해 보세요.", path: "/services" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Services />
    </Suspense>
  );
}
