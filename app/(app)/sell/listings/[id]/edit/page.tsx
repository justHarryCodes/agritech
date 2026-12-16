import { notFound } from "next/navigation";
import { requireApprovedSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { BackLink, Card, PageTitle } from "@/components/app/ui";
import type { ProductKey } from "@/lib/constants";
import ListingForm from "../../ListingForm";
import { updateListing } from "../../actions";

export const metadata = { title: "Edit listing · Agritech" };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireApprovedSeller();
  const listing = await db.listing.findFirst({ where: { id, sellerId: user.id, status: { not: "REMOVED" } } });
  if (!listing) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <BackLink href="/sell/listings">My listings</BackLink>
      <PageTitle eyebrow="Edit listing" title={listing.title} />
      <Card chamfer className="!p-7">
        <ListingForm action={updateListing.bind(null, listing.id)} defaults={listing} defaultProduct={listing.product as ProductKey} submitLabel="Save changes" />
      </Card>
    </div>
  );
}
