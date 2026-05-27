import Link from "next/link";
interface BookPageProps {
  params:Promise< {
    id: string;
  }>;
}

async function getBook(id: string) {
  try {
    const response = await fetch(
      `http://localhost:3000/api/books/${encodeURIComponent(id)}`,
      {
        cache: "no-store",
      }
    );

    const data = await response.json();

    console.log("BOOK DATA:", data);

    return data;
  } catch (error) {
    console.error("Frontend fetch error:", error);

    return null;
  }
}
    
export default async function BookPage({
  params,
}: BookPageProps) {
  const { id } = await params;  
  console.log("BOOK ID:", id);
  const book = await getBook(id);
  console.log("BOOK RESPONSE:", book);

  // FALLBACK UI
  if (!book || !book.volumeInfo) {
    return (
      <main className="min-h-screen bg-[#fdf9f3] flex items-center justify-center px-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-serif text-[#2d1e15]">
            Book not found
          </h1>

          <p className="text-slate-600">
            We couldn’t load this book right now.
          </p>

          <a
            href="/"
            className="inline-block mt-4 px-6 py-3 bg-[#3d2b1f] text-white rounded-2xl hover:bg-[#523a2a] transition"
          >
            Return Home
          </a>
        </div>
      </main>
    );
  }

  const info = book.volumeInfo;
  const category =
  info.categories?.[0] || "fiction";

const recommendationsResponse =
  await fetch(
    `https://www.googleapis.com/books/v1/volumes?q=subject:${encodeURIComponent(category)}&maxResults=6&key=${process.env.GOOGLE_BOOKS_API_KEY}`,
    {
      cache: "no-store",
    }
  );

const recommendationsData =
  await recommendationsResponse.json();

const recommendations =
  recommendationsData.items || [];
  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16">

        {/* BOOK COVER */}
        <div>
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-orange-100 bg-white">
            <img
              src={
                info.imageLinks?.extraLarge ||
                info.imageLinks?.large ||
                info.imageLinks?.medium ||
                info.imageLinks?.thumbnail?.replace(
                  "http://",
                  "https://"
                ) ||
                "https://placehold.co/600x900"
              }
              alt={info.title}
              className="w-full object-cover"
            />
          </div>
        </div>

        {/* BOOK INFO */}
        <div className="space-y-6">
          <div>
            <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
              Literary Collection
            </p>

            <h1 className="text-5xl font-serif text-[#2d1e15] leading-tight">
              {info.title}
            </h1>

            {info.authors && (
              <p className="mt-4 text-lg text-[#6b4d3a]">
                by {info.authors.join(", ")}
              </p>
            )}
          </div>

          {/* RATINGS */}
          {info.averageRating && (
            <div className="flex items-center gap-3">
              <div className="text-amber-500 text-lg">
                ★ {info.averageRating}
              </div>

              <span className="text-sm text-slate-500">
                ({info.ratingsCount || 0} ratings)
              </span>
            </div>
          )}

          {/* CATEGORIES */}
          {info.categories && (
            <div className="flex flex-wrap gap-2">
              {info.categories.map((category: string) => (
                <span
                  key={category}
                  className="px-3 py-1 bg-orange-100 text-[#a35e36] rounded-full text-sm"
                >
                  {category}
                </span>
              ))}
            </div>
          )}

          {/* DESCRIPTION */}
          {info.description && (
            <div
              className="prose prose-stone max-w-none text-[#3d2b1f]"
              dangerouslySetInnerHTML={{
                __html: info.description,
              }}
            />
          )}

          {/* ACTIONS */}
          <div className="flex gap-4 pt-6">
            <button className="px-8 py-4 bg-[#3d2b1f] text-white rounded-2xl font-medium hover:bg-[#523a2a] transition shadow-lg">
              Add to Cart
            </button>

            <button className="px-8 py-4 border border-[#3d2b1f]/20 rounded-2xl font-medium hover:bg-white transition">
              Add to Wishlist
            </button>
          </div>

          {/* EXTRA INFO */}
          <div className="pt-8 border-t border-orange-100 grid grid-cols-2 gap-6 text-sm">
            {info.publisher && (
              <div>
                <p className="font-semibold text-[#2d1e15]">
                  Publisher
                </p>

                <p className="text-slate-600">
                  {info.publisher}
                </p>
              </div>
            )}

            {info.publishedDate && (
              <div>
                <p className="font-semibold text-[#2d1e15]">
                  Published
                </p>

                <p className="text-slate-600">
                  {info.publishedDate}
                </p>
              </div>
            )}

            {info.pageCount && (
              <div>
                <p className="font-semibold text-[#2d1e15]">
                  Pages
                </p>

                <p className="text-slate-600">
                  {info.pageCount}
                </p>
              </div>
            )}

            {info.language && (
              <div>
                <p className="font-semibold text-[#2d1e15]">
                  Language
                </p>

                <p className="text-slate-600 uppercase">
                  {info.language}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* RECOMMENDATIONS */}
<section className="mt-24">
  <div className="max-w-7xl mx-auto">

    <div className="mb-10">
      <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
        Curated Discovery
      </p>

      <h2 className="text-4xl font-serif text-[#2d1e15]">
        Readers Also Explore
      </h2>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
      {recommendations.map((item: any) => (
        <Link
          key={item.id}
          href={`/books/${item.id}`}
          className="group"
        >
          <div className="bg-white rounded-2xl overflow-hidden shadow-md border border-orange-100 hover:-translate-y-1 hover:shadow-xl transition">

            <img
              src={
                (
                  item.volumeInfo.imageLinks
                    ?.thumbnail ||
                  item.volumeInfo.imageLinks
                    ?.smallThumbnail
                )?.replace(
                  "http://",
                  "https://"
                ) ||
                "https://placehold.co/300x450"
              }
              alt={item.volumeInfo.title}
              className="w-full aspect-[3/4] object-cover"
            />

            <div className="p-4">
              <h3 className="font-serif text-[#2d1e15] line-clamp-2">
                {item.volumeInfo.title}
              </h3>

              <p className="text-sm text-slate-500 mt-2 line-clamp-1">
                {item.volumeInfo.authors?.join(
                  ", "
                )}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  </div>
</section>
    </main>
  );
}