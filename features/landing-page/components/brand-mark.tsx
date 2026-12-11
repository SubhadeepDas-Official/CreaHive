import Image from "next/image"

/** The one CreaHive logo. Navbar and footer both use this file. */

export const brandMarkSrc = "/marketing/brand-mark.png"

export function BrandMark({ name, size = 32 }: { name?: string; size?: number }) {
  // The image optimizer's tiny copy smears the two shapes. The browser scales the original file instead.
  const sourceSize = Math.max(size * 4, 128)
  return (
    <span className="inline-flex items-center gap-2.5 text-neutral-950">
      <Image
        src={brandMarkSrc}
        alt={name ? "" : "CreaHive"}
        width={sourceSize}
        height={sourceSize}
        unoptimized
        className="object-contain"
        style={{ width: size, height: size }}
      />
      {name ? (
        <span className="text-[1.45rem] font-extrabold tracking-[-0.05em]">{name}</span>
      ) : null}
    </span>
  )
}
