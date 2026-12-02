import { Star, TreePine } from "lucide-react";

export default function ChristmasTree() {
  return (
    <span aria-hidden="true" className="relative flex h-7 w-5 shrink-0 items-end justify-center">
      <Star className="absolute top-0 size-2.5 fill-current text-gold" />
      <TreePine className="size-5 fill-current text-[#72a782]" />
    </span>
  );
}
