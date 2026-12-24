import type { ImageAsset } from '@/lib/image'
import { cn } from '@/lib/utils'

/**
 * 넓은 화면과 휴대폰에 서로 다른 사진을 쓴다. 같은 장면을 세로로 따로 만든 것이라 얼굴이 잘리지 않는다.
 * 사진의 비율은 부르는 쪽의 className 으로 정하고, 두 비율이 원본과 같아야 한다.
 */
export function Picture({ image, mobileImage, alt, eager, media = '(min-width: 768px)', className }: { image: ImageAsset; mobileImage: ImageAsset; alt: string; eager?: boolean; media?: string; className?: string }) {
  return (
    <picture>
      <source media={media} srcSet={image.url} width={image.width} height={image.height} />
      <img
        src={mobileImage.url}
        width={mobileImage.width}
        height={mobileImage.height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        className={cn('block bg-secondary object-cover', className)}
      />
    </picture>
  )
}
