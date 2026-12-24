import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import type { SessionUser } from "@/types";

export default async function MainLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user as SessionUser | undefined;
  const { t } = await getTranslator();

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">
        {t("Aller au contenu", "تخطَّ إلى المحتوى")}
      </a>
      <Navbar user={user ?? null} />
      <main id="main" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
