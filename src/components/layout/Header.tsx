type HeaderProps = {
  title?: string;
  description?: string;
};

export function Header({ title, description }: HeaderProps) {
  return (
    <header className="border-b border-neutral-200 bg-white px-8 py-6 dark:border-neutral-800 dark:bg-neutral-950">
      <div>
        {title && (
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {title}
          </h1>
        )}
        {description && (
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        )}
      </div>
    </header>
  );
}
