import * as React from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  fallback?: string
}

function Avatar({ src, alt, fallback, className, ...props }: AvatarProps) {
  return (
    <div className={cn("relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full", className)} {...props}>
      {src ? (
        <Image src={src} alt={alt || "Avatar"} width={36} height={36} className="aspect-square h-full w-full" unoptimized />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-full bg-muted text-xs font-medium uppercase text-muted-foreground">
          {fallback || alt?.charAt(0) || "?"}
        </div>
      )}
    </div>
  )
}

export { Avatar }
