import { requireApprovedSeller } from "@/lib/auth";
import { BackLink, Card, PageTitle } from "@/components/app/ui";
import ListingForm from "../ListingForm";
import { createListing } from "../actions";

export const metadata = { title: "New listing · Agritech" };

export default async function NewListingPage() {
  const user = await requireApprovedSeller();
  return (
    <div className="mx-auto max-w-4xl">
      <BackLink href="/sell/listings">My listings</BackLink>
      <PageTitle eyebrow="New listing" title="List your produce." />
      <Card chamfer className="!p-7">
        <ListingForm action={createListing} submitLabel="Publish listing" defaultProduct={user.businessType === "FARMER" ? "PALM_FRUIT" : "PALM_OIL"} defaults={{ state: user.seller?.state, lga: user.seller?.lga }} />
      </Card>
    </div>
  );
}
