import ProductListingPage from "@/components/ecommerce/product-listing-page";

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  return <ProductListingPage categorySlug={category} />;
}
