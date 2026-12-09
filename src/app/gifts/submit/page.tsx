import type { Metadata } from "next";
import GuideShell from "../../guides/GuideShell";
import { pageMetadata } from "../../../lib/pageMetadata";
import SubmitForm from "./SubmitForm";
import { launchUrl } from "../../../lib/launch";

export const metadata: Metadata = pageMetadata({
  title: "Suggest a product for Gift picks",
  description: "Brands and shops: tell us about a product that makes a great gift. We review every suggestion.",
  path: "/gifts/submit",
  homepageImage: true,
});

export default function SubmitPage() {
  return (
    <GuideShell>
      <div className="pt-8">
        <h1 className="text-3xl font-semibold tracking-tight">Suggest a product for Gift picks</h1>
        <p className="mt-4 text-secondary dark:text-secondary-dark leading-relaxed">
          We feature products that make great gifts, labeled as partner picks, on pages people read when they’re deciding
          what to give. Tell us about yours and we’ll get back to you. Featuring is our call, and partner arrangements are
          always disclosed on the page.
        </p>
        <p className="mt-3 text-secondary dark:text-secondary-dark leading-relaxed">
          Want a listing today instead? <a href={launchUrl("/submit")}>Gift Launch</a> publishes your product right away.
        </p>
        <SubmitForm />
      </div>
    </GuideShell>
  );
}
