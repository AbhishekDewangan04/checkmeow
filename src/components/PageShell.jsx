import SiteHeader from "@/components/SiteHeader";

export default function PageShell({ children, className = "" }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className={`mx-auto max-w-[1336px] px-6 pb-14 pt-8 ${className}`}>{children}</main>
    </div>
  );
}