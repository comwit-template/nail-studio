import { Skeleton } from '@/lib/components/ui/skeleton'
import { container } from './styles'

/** 안쪽 화면을 기다리는 동안의 자리. 큰 영어 이름 아래에 타원 네 개가 놓인다. */
export function PageBones() {
  return (
    <div className={container + ' pt-8 pb-24 md:pt-14'} aria-hidden="true">
      <Skeleton className="h-20 w-60 md:h-32 md:w-[26rem]" />
      <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-10">
        {[0, 1, 2, 3].map((index) => <Skeleton key={index} className="aspect-[4/5] w-full rounded-[50%]" />)}
      </div>
    </div>
  )
}
