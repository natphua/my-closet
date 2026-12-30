export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="font-serif text-4xl">{children}</h1>;
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-t border-rule py-16 text-center text-muted">
      {children}
    </p>
  );
}
