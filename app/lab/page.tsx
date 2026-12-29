import { LabEnvironmentStage } from "@/components/lab/LabEnvironmentStage";
import { journey } from "@/data/journey";

export const metadata = {
  title: journey.labTitle,
  description: journey.labIntro,
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <section id="stations" className="py-12 md:py-16" aria-labelledby="lab-env-heading">
      <LabEnvironmentStage />
    </section>
  );
}
