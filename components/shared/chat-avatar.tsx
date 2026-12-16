"use client"
import { useState } from "react"
import Image from "next/image"
import { UsersRound } from "lucide-react"
import { initials } from "@/lib/profile-labels"

export function ChatAvatar({ name, photo, group = false, small = false }: { name: string; photo?: string; group?: boolean; small?: boolean }) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null)
  return <span className={`chat-avatar ${small ? "size-8" : "size-10"} ${group ? "chat-avatar-group" : ""}`}>
    {group ? <UsersRound size={20} /> : photo && photo !== failedPhoto ? <Image src={photo} alt="" width={40} height={40} unoptimized onError={() => setFailedPhoto(photo)} className="size-full rounded-full object-cover" /> : initials(name)}
  </span>
}
