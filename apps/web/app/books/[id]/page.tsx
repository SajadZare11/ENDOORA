import { notFound } from "next/navigation";
import { DOWNLOAD_ITEMS } from "../../../data/downloads";
import BookReader from "./BookReader";

export default async function BookReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!DOWNLOAD_ITEMS.some(item => item.id === id)) notFound();
  return <BookReader bookId={id} />;
}
