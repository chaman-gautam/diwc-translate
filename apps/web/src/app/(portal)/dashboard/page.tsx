import { FileText, Languages, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

const upcomingFeatures = [
  {
    icon: FileText,
    title: "Document management",
    description:
      "Upload, organize, and manage documents from your workspace.",
  },
  {
    icon: Languages,
    title: "Document translation",
    description:
      "Translate documents while preserving their original layout.",
  },
  {
    icon: Users,
    title: "Team collaboration",
    description:
      "Work with team members and manage shared translation projects.",
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <PageHeader
        eyebrow="WORKSPACE"
        title="Dashboard"
        description="Your document translation workspace at a glance."
        action={<Badge variant="warning">In development</Badge>}
      />

      <Card padding="lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <FileText className="h-7 w-7" />
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-foreground">
              Welcome to your workspace
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-secondary-text">
              Your portal is being prepared. Document uploads, translation
              workflows, and workspace activity will become available as
              these modules are implemented.
            </p>
          </div>
        </div>
      </Card>

      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Workspace features
          </h2>
          <p className="mt-1 text-sm text-muted-text">
            Core capabilities planned for the portal.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {upcomingFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <Card key={feature.title} padding="lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="neutral">Planned</Badge>
                </div>

                <h3 className="mt-5 text-sm font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-secondary-text">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
