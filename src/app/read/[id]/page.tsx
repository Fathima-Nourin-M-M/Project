"use client";

import { useEffect, useState } from "react";

import { useParams } from "next/navigation";

import {
  Document,
  Page,
  pdfjs,
} from "react-pdf";

import "react-pdf/dist/Page/AnnotationLayer.css";

import "react-pdf/dist/Page/TextLayer.css";

import { supabase } from "@/lib/supabase";

import { useUser } from "@/hooks/useUser";

pdfjs.GlobalWorkerOptions.workerSrc =
  `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface GutendexBook {

  id: number;

  title: string;

  authors: {
    name: string;
  }[];

  formats: Record<
    string,
    string
  >;
}

export default function DynamicReadPage() {

  const params = useParams();

  const { user } = useUser();

  const [book, setBook] =
    useState<GutendexBook | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [hasAccess, setHasAccess] =
    useState(false);

  const [numPages, setNumPages] =
    useState<number>();

  const [pageNumber, setPageNumber] =
    useState(1);

  useEffect(() => {

    async function verifyAccess() {

      try {

        setLoading(true);

        /*
          FREE GUTENDEX BOOKS
          ARE ALWAYS ACCESSIBLE
        */

        const gutendexResponse =
          await fetch(
            `https://gutendex.com/books/${params.id}`
          );

        if (
          gutendexResponse.ok
        ) {

          const data =
            await gutendexResponse.json();

          setBook(data);

          setHasAccess(true);

          return;
        }

        /*
          PURCHASED EBOOK CHECK
        */

        if (!user) {

          setHasAccess(false);

          return;
        }

        const { data: purchase } =
          await supabase
            .from("purchases")
            .select("*")
            .eq(
              "user_id",
              user.id
            )
            .eq(
              "product_id",
              params.id
            )
            .single();

        if (!purchase) {

          setHasAccess(false);

          return;
        }

        const { data: product } =
          await supabase
            .from("products")
            .select("*")
            .eq(
              "id",
              params.id
            )
            .single();

        if (!product) {

          setHasAccess(false);

          return;
        }

        setBook({
          id: Number(product.id),

          title: product.title,

          authors:
            product.authors?.map(
              (author: string) => ({
                name: author,
              })
            ) || [],

          formats: {
            "application/pdf":
              product.ebook_url,
          },
        });

        setHasAccess(true);

      } catch (error) {

        console.error(error);

      } finally {

        setLoading(false);
      }
    }

    verifyAccess();

  }, [params.id, user]);

  if (loading) {

    return (
      <main className="min-h-screen bg-[#111111] text-white flex items-center justify-center">

        <p className="text-xl">
          Loading book...
        </p>
      </main>
    );
  }

  if (!hasAccess) {

    return (
      <main className="min-h-screen bg-[#111111] text-white flex items-center justify-center px-8">

        <div className="max-w-xl text-center">

          <p className="uppercase tracking-[0.2em] text-xs text-amber-400 font-bold mb-4">
            Access Restricted
          </p>

          <h1 className="text-5xl font-serif mb-6">
            Ebook Locked
          </h1>

          <p className="text-slate-400 text-lg leading-relaxed">
            You need to purchase this ebook
            before accessing the reader.
          </p>
        </div>
      </main>
    );
  }

  if (!book) {

    return (
      <main className="min-h-screen bg-[#111111] text-white flex items-center justify-center">

        <p className="text-xl">
          Book not found.
        </p>
      </main>
    );
  }

  const pdfUrl =
    book.formats[
      "application/pdf"
    ];

  return (
    <main className="min-h-screen bg-[#1a1a1a] text-white">

      {/* TOP BAR */}
      <div className="sticky top-0 z-50 bg-black/70 backdrop-blur-xl border-b border-white/10">

        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

          <div>

            <p className="text-xs uppercase tracking-[0.2em] text-amber-400 font-bold">
              Dynamic Reader
            </p>

            <h1 className="text-2xl font-serif">
              {book.title}
            </h1>

            <p className="text-sm text-slate-400 mt-1">
              {book.authors
                ?.map(
                  (author) =>
                    author.name
                )
                .join(", ")}
            </p>
          </div>

          <div className="flex items-center gap-4">

            <button
              disabled={pageNumber <= 1}
              onClick={() =>
                setPageNumber(
                  (prev) =>
                    prev - 1
                )
              }
              className="px-4 py-2 bg-white/10 rounded-xl disabled:opacity-40"
            >
              Previous
            </button>

            <p>
              Page {pageNumber}
              {numPages
                ? ` / ${numPages}`
                : ""}
            </p>

            <button
              disabled={
                pageNumber >=
                (numPages || 1)
              }
              onClick={() =>
                setPageNumber(
                  (prev) =>
                    prev + 1
                )
              }
              className="px-4 py-2 bg-white/10 rounded-xl disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* PDF */}
      <div className="flex justify-center py-10 px-4 overflow-auto">

        {pdfUrl ? (

          <Document
            file={pdfUrl}
            onLoadSuccess={({
              numPages,
            }: {
              numPages: number;
            }) =>
              setNumPages(
                numPages
              )
            }
            loading={
              <p className="text-lg">
                Loading PDF...
              </p>
            }
            error={
              <p className="text-red-400 text-lg">
                Failed to load PDF file.
              </p>
            }
          >

            <Page
              pageNumber={
                pageNumber
              }
              width={900}
              renderTextLayer
              renderAnnotationLayer
            />
          </Document>

        ) : (

          <div className="text-center">

            <p className="text-xl text-slate-400">
              No PDF available for this book.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}