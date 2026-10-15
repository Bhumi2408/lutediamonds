// app/api/products/[id]/duplicate/route.js
// Copies a product for SEO — new slug, unpublished (reachable by URL only).
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { getCurrentAdmin } from "@/lib/auth";
import { toApiError } from "@/lib/apiError";

async function nextFreeSlug(base) {
  let slug = `${base}-copy`;
  for (let n = 2; await Product.exists({ slug }); n++) slug = `${base}-copy-${n}`;
  return slug;
}

export async function POST(req, { params }) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Your session expired. Please sign in again." },
        { status: 401 }
      );
    }

    const { id } = await params;
    await connectDB();
    const source = await Product.findById(id).lean();
    if (!source) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const { _id, createdAt, updatedAt, __v, ...rest } = source;
    const copy = await Product.create({
      ...rest,
      name: `${source.name} (Copy)`,
      slug: await nextFreeSlug(source.slug),
      published: false,
      featured: false,
      ratingAvg: 0,
      ratingCount: 0,
    });

    return NextResponse.json(copy, { status: 201 });
  } catch (err) {
    const { status, body } = toApiError(err);
    return NextResponse.json(body, { status });
  }
}
