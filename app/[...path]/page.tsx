type TopicStubPageProps = {
  params: Promise<{ path: string[] }>;
};

export default async function TopicStubPage({ params }: TopicStubPageProps) {
  const { path } = await params;
  const pathname = `/${path.join("/")}`;

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        Topic page (stub)
      </h1>
      <p className="mt-2 text-muted-foreground">{pathname}</p>
    </>
  );
}
