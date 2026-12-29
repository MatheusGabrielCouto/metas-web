import { Page } from "@/components/scene";

export default function SheetLayout({ children }: { children: React.ReactNode }) {
  return <Page dawn={0.3}>{children}</Page>;
}
