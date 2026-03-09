"use client";

import { PageHeader } from "@/components/ui/PageHeader";

type HeaderProps = {
  title?: string;
  description?: string;
  action?: React.ReactNode;
};

export function Header({ title, description, action }: HeaderProps) {
  if (!title) return null;
  return (
    <PageHeader
      title={title}
      description={description}
      action={action}
    />
  );
}
