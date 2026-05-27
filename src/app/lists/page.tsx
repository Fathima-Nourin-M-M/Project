"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ListsPage() {

  const [lists, setLists] =
    useState<any[]>([]);

  useEffect(() => {

    const storedLists =
      JSON.parse(
        localStorage.getItem(
          "literaryLists"
        ) || "[]"
      );

    setLists(storedLists);

  }, []);

  return (
    <main className="min-h-screen bg-[#fdf9f3] px-8 py-16">

      <div className="max-w-7xl mx-auto">

        <div className="flex items-center justify-between mb-12">

          <div>
            <p className="uppercase tracking-[0.2em] text-xs font-bold text-[#c2784e] mb-3">
              Community Curation
            </p>

            <h1 className="text-5xl font-serif text-[#2d1e15]">
              Literary Lists
            </h1>
          </div>

          <Link
            href="/lists/create"
            className="px-6 py-3 bg-[#3d2b1f] text-white rounded-xl"
          >
            Create List
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {lists.map((list) => (

            <Link
              href={`/lists/${list.id}`}
              key={list.id}
              className="bg-white rounded-3xl shadow-lg border border-orange-100 p-6 space-y-5 block hover:-translate-y-1 hover:shadow-2xl transition"
            >

              <div>
                <h2 className="text-2xl font-serif text-[#2d1e15]">
                  {list.title}
                </h2>

                <p className="text-slate-600 mt-3 line-clamp-3">
                  {list.description}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-[#c2784e] mb-2">
                  Curated By
                </p>

                <p className="text-[#2d1e15] font-medium">
                  {list.creator || "Anonymous"}
                </p>
              </div>

              {/* TAGS */}
              <div className="flex flex-wrap gap-2">
                {list.tags?.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-[#3d2b1f] text-white rounded-full text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* BOOKS */}
              <div className="space-y-2">
                {list.books?.slice(0, 4).map((book: any) => (
                  <div
                    key={book.id}
                    className="text-sm text-slate-700"
                  >
                    • {book.title}
                  </div>
                ))}
              </div>

              {/* FOOTER */}
              <div className="pt-4 border-t border-orange-100 flex items-center justify-between">

                <span className="text-sm text-slate-500">
                  {list.books?.length || 0} books
                </span>

                <span className="text-sm font-medium text-[#c2784e]">
                  Open Collection →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}