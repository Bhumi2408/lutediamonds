const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
const BRAND_NAME = "Lute Diamonds";

function stripHtml(html) {
  return (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function absoluteUrl(src) {
  if (!src) return undefined;
  return src.startsWith("http") ? src : `${SITE_URL}${src}`;
}

const SPEC_LABELS = {
  centerStone: "Center Stone",
  accentStones: "Accent Stones",
  metal: "Metal",
  totalCarats: "Total Carats",
  totalWeight: "Total Weight",
  size: "Size",
  certificate: "Certificate",
};

const isRealValue = (v) => {
  const s = String(v || "").trim();
  return s && s.toLowerCase() !== "n/a";
};

// Full JSON-LD for a product page: Product + BreadcrumbList + FAQPage (when FAQs exist).
// Generated automatically from the data entered in the admin.
export function buildProductSchema(product, { reviews = [] } = {}) {
  const url = `${SITE_URL}/product/${product.slug}`;
  const images = (product.images || []).map(absoluteUrl).filter(Boolean);
  const specs = product.specs || {};
  const description =
    stripHtml(product.description).slice(0, 5000) || product.metaDescription || undefined;

  // price valid for one year ahead (recommended by Google)
  const priceValidUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const additionalProperty = Object.entries(SPEC_LABELS)
    .filter(([key]) => isRealValue(specs[key]))
    .map(([key, name]) => ({ "@type": "PropertyValue", name, value: String(specs[key]).trim() }));

  const productNode = {
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    url,
    image: images.length ? images : undefined,
    description,
    sku: product._id ? String(product._id) : undefined,
    mpn: isRealValue(specs.certificate) ? String(specs.certificate).trim() : undefined,
    brand: { "@type": "Brand", name: BRAND_NAME },
    category: product.category?.name || undefined,
    material: isRealValue(specs.metal) ? specs.metal : undefined,
    size: isRealValue(specs.size) ? specs.size : undefined,
    keywords: product.keywords?.length ? product.keywords.join(", ") : undefined,
    additionalProperty: additionalProperty.length ? additionalProperty : undefined,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "ZAR",
      price: Number(product.price).toFixed(2),
      priceValidUntil,
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: BRAND_NAME },
    },
  };

  if (product.ratingCount > 0) {
    productNode.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(product.ratingAvg).toFixed(1),
      reviewCount: product.ratingCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (reviews.length) {
    productNode.review = reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.userName },
      datePublished: r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : undefined,
      reviewBody: r.comment || undefined,
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
    }));
  }

  const crumbs = [
    { name: "Home", item: SITE_URL || "/" },
    { name: "Shop", item: `${SITE_URL}/shop` },
    product.category?.slug && {
      name: product.category.name,
      item: `${SITE_URL}/product-category/${product.category.slug}`,
    },
    { name: product.name, item: url },
  ].filter(Boolean);

  const graph = [
    productNode,
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: c.item,
      })),
    },
  ];

  const faqs = (product.faqs || []).filter((f) => f?.question && f?.answer);
  if (faqs.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function buildBlogPostSchema(post) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = absoluteUrl(post.coverImage);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    image: image ? [image] : undefined,
    description: post.excerpt || stripHtml(post.content).slice(0, 300) || undefined,
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@type": "Organization", name: BRAND_NAME },
    publisher: { "@type": "Organization", name: BRAND_NAME },
  };
}
