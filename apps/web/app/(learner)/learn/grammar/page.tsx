import type { Metadata } from "next";
import { buildMetadata } from "@/lib/public-site";
import { FriendlyGrammarStudio } from "@/components/friendly-grammar/FriendlyGrammarStudio";

export const metadata: Metadata = buildMetadata(
  "fa",
  "/learn/grammar",
  "گرامر خودمونی | ایندورا",
  "یادگیری ساده، شیرین و بدون اصطلاحات سختِ ۱۱۵ نکته گرامری انگلیسی از سطح A1 تا C2 با دایره تعاملی، مثال روزمره، تمرین ریز و تمرین مکالمه.",
);

export default function FriendlyGrammarPage() {
  return <FriendlyGrammarStudio />;
}
