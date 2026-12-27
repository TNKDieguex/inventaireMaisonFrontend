import { CategorieProduit, type CategorieProduitType, type ProduitDto } from "../features/produits/types";

export const CATEGORIE_LABELS: Record<CategorieProduitType, string> = {
    [CategorieProduit.FRUIT_ET_LEGUMES]: 'Fruits et légumes',
    [CategorieProduit.LAITIER_ET_OEUFS]: 'Laitier et œufs',
    [CategorieProduit.GARDE_MANGER]: 'Garde-manger',
    [CategorieProduit.VIANDE]: 'Viande',
    [CategorieProduit.POISSON_ET_FRUITS_DE_MER]: 'Poisson et fruits de mer',
    [CategorieProduit.BOISSONS]: 'Boissons',
    [CategorieProduit.SNACKS]: 'Snacks',
    [CategorieProduit.SAUCES_ET_CONDIMENTS]: 'Sauces et condiments',
    [CategorieProduit.ENTRETIEN_MENAGER_ET_NETTOYAGE]: 'Entretien ménager',
    [CategorieProduit.SOINS_ET_BEAUTE]: 'Soins et beauté',
    [CategorieProduit.ESSENTIELS_POUR_ANIMAUX]: 'Essentiels pour animaux',
    [CategorieProduit.SURGELES]: 'Surgelés',
    [CategorieProduit.BIOLOGIQUE]: 'Biologique',
    [CategorieProduit.PAIN_ET_PATISSERIES]: 'Pain et pâtisseries',
    [CategorieProduit.AUTRES]: 'Autres',
};

export const formatCategorie = (categorie: string): string => {
    if (categorie in CATEGORIE_LABELS) {
        return CATEGORIE_LABELS[categorie as CategorieProduitType];
    }
    const texte = categorie.toLowerCase().replace(/_/g, ' ');
    return texte.charAt(0).toUpperCase() + texte.slice(1);
};

export type UniteNotification = 'jours' | 'semaines' | 'mois';

export const DELAI_ALERTE_JOURS = 7;

export const normaliserTexte = (texte: string): string =>
    texte
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

export const calculerJoursRestants = (dateLimite: string): number => {
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);
    const [year, month, day] = dateLimite.split('-').map(Number);
    const dateDExpiration = new Date(year, month - 1, day);
    const differenceMs = dateDExpiration.getTime() - aujourdHui.getTime();
    return Math.ceil(differenceMs / (1000 * 60 * 60 * 24));
};

export const estProduitUrgent = (produit: ProduitDto): boolean => {
    if (produit.quantite <= produit.quantiteMinimal) return true;
    if (!produit.dateLimiteConsommation || produit.quantite <= 0) return false;
    return calculerJoursRestants(produit.dateLimiteConsommation) <= DELAI_ALERTE_JOURS;
};

export const formatDateLocaleISO = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const calculerDatesNotification = (
    quantite: number,
    unite: UniteNotification
): { dateAlerte: string; dateLimiteConsommation: string } => {
    const dateAlerte = new Date();
    dateAlerte.setHours(0, 0, 0, 0);

    if (unite === 'jours') {
        dateAlerte.setDate(dateAlerte.getDate() + quantite);
    } else if (unite === 'semaines') {
        dateAlerte.setDate(dateAlerte.getDate() + quantite * 7);
    } else {
        dateAlerte.setMonth(dateAlerte.getMonth() + quantite);
    }

    const dateLimite = new Date(dateAlerte);
    dateLimite.setDate(dateLimite.getDate() + DELAI_ALERTE_JOURS);

    return {
        dateAlerte: formatDateLocaleISO(dateAlerte),
        dateLimiteConsommation: formatDateLocaleISO(dateLimite),
    };
};