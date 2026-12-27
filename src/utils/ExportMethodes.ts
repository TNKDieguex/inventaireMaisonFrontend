export type UniteNotification = 'jours' | 'semaines' | 'mois';

export const DELAI_ALERTE_JOURS = 7;

export const calculerJoursRestants = (dateLimite: string): number => {
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);
    const [year, month, day] = dateLimite.split('-').map(Number);
    const dateDExpiration = new Date(year, month - 1, day);
    const differenceMs = dateDExpiration.getTime() - aujourdHui.getTime();
    return Math.ceil(differenceMs / (1000 * 60 * 60 * 24));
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