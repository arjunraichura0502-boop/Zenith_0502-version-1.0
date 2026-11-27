import { PageShell } from "@/components/layout/page-shell";
import { BooksSection } from "@/components/sections/books-section";
import { fetchBooks } from "@/lib/content-data";

export const metadata = { title: "Books | ZENITH" };

export const revalidate = 3600;

export default async function BooksPage() {
  const books = await fetchBooks();

  return (
    <PageShell>
      <BooksSection initialBooks={books} />
    </PageShell>
  );
}
