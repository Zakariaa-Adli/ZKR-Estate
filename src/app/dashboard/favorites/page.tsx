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
        eyebrow={t("My workspace", "Mon espace", "مساحتي", "Mi espacio")}
        title={t("My favorites", "Mes favoris", "مفضلتي", "Mis favoritos")}
        description={t("The properties you saved to find them later.", "Les biens que vous avez enregistrés pour les retrouver plus tard.", "العقارات التي حفظتها للعودة إليها لاحقًا.", "Los inmuebles que has guardado para encontrarlos más tarde.")}
      />

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          <span className="sr-only">{t("Loading favorites…", "Chargement des favoris…", "جارٍ تحميل المفضلة…", "Cargando favoritos…")}</span>
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
        </div>
      ) : loadError ? (
        <Alert
          variant="error"
          title={t("Could not load your favorites.", "Impossible de charger vos favoris.", "تعذّر تحميل مفضلتك.", "No se pudieron cargar tus favoritos.")}
          action={
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
            </Button>
          }
        >
          {t("Check your connection and try again.", "Vérifiez votre connexion puis réessayez.", "تحقق من اتصالك ثم حاول مرة أخرى.", "Comprueba tu conexión e inténtalo de nuevo.")}
        </Alert>
      ) : favorites.length === 0 ? (
        <Empty
          icon={<Heart className="h-6 w-6" />}
          title={t("No saved properties", "Aucun bien enregistré", "لا توجد عقارات محفوظة", "No hay inmuebles guardados")}
          description={t("Tap the heart on a listing to save it here.", "Touchez le cœur sur une annonce pour l'enregistrer ici.", "اضغط على القلب في أي إعلان لحفظه هنا.", "Pulsa el corazón en un anuncio para guardarlo aquí.")}
          action={
            <ButtonLink href="/properties">
              {t("Browse properties", "Parcourir les biens", "تصفح العقارات", "Explorar inmuebles")}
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
