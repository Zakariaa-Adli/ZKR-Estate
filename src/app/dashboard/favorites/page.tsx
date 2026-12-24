"use client";

import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyCardSkeleton } from "@/components/ui/skeleton";
import { Empty } from "@/components/ui/empty";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useLocale } from "@/components/providers/locale-provider";
import type { PropertyWithAgent } from "@/types";

export default function FavoritesPage() {
  const { t } = useLocale();
  const [favorites, setFavorites] = useState<PropertyWithAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/favorites");
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setFavorites(Array.isArray(data) ? data : []);
    } catch {
      setLoadError(true);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("Mon espace", "مساحتي")}
        title={t("Mes favoris", "مفضلتي")}
        description={t(
          "Les biens que vous avez enregistrés pour les retrouver plus tard.",
          "العقارات التي حفظتها للعودة إليها لاحقًا."
        )}
      />

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          <span className="sr-only">{t("Chargement des favoris…", "جارٍ تحميل المفضلة…")}</span>
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
        </div>
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Impossible de charger vos favoris.", "تعذّر تحميل مفضلتك.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Réessayer", "إعادة المحاولة")}
            </Button>
          }
        >
          {t(
            "Vérifiez votre connexion puis réessayez.",
            "تحقق من اتصالك ثم حاول مرة أخرى."
          )}
        </Alert>
      ) : favorites.length === 0 ? (
        <Empty
          icon={<Heart className="h-6 w-6" />}
          title={t("Aucun bien enregistré", "لا توجد عقارات محفوظة")}
          description={t(
            "Touchez le cœur sur une annonce pour l'enregistrer ici.",
            "اضغط على القلب في أي إعلان لحفظه هنا."
          )}
          action={
            <ButtonLink href="/properties">
              {t("Parcourir les biens", "تصفح العقارات")}
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-6 xl:gap-y-10">
          {favorites.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavorite
              isAuthenticated
              onFavoriteChange={(propertyId, favorited) => {
                if (!favorited) {
                  setFavorites((current) =>
                    current.filter((item) => item.id !== propertyId)
                  );
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
