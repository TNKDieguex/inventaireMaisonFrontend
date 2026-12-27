import {useCallback, useEffect, useMemo, useState} from 'react';
import {CategorieProduit, type ProduitDto} from "../types";
import {getFamilleIdFromToken, getValidCachedProduits} from "../../../utils/jwtUtils.ts";
import {useNavigate} from "react-router-dom";
import ItemProduit from "./ItemProduit.tsx";
import axios from "axios";
import type {ErreurResponseDto} from "../../auth/types";
import {fetchAndCacheProduits} from "../../../utils/ProduitCache.ts";
import Button from "../../../components/Button.tsx";
import EmptyState from "../../../components/EmptyState.tsx";
import {normaliserTexte} from "../../../utils/ExportMethodes.ts";

const ListeProduits = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const [categorieSelectionnee, setCategorieSelectionnee] = useState<string>('TOUS');
    const [recherche, setRecherche] = useState<string>('');

    const [familleUuid] = useState<string | null>(() => {
        const token = localStorage.getItem('token');
        return token ? getFamilleIdFromToken(token) : null;
    });
    const [listeProduits, setListeProduits] = useState<ProduitDto[]>(() => {
        return getValidCachedProduits(familleUuid) || [];
    });
    const fetchListeProduits = useCallback(async () => {
        if (!familleUuid) return;
        try {
            const data = await fetchAndCacheProduits(familleUuid);
            setListeProduits(data);
        } catch (erreur: unknown) {
            if (axios.isAxiosError<ErreurResponseDto>(erreur)) {
                setError(erreur.response?.data?.message || 'Échec de la connexion. Veuillez réessayer.');
            } else {
                setError('Une erreur inattendue est survenue. Veuillez réessayer plus tard.');
            }
        }
    }, [familleUuid]);

    useEffect(() => {
        if (!familleUuid) {
            localStorage.clear();
            sessionStorage.clear();
            navigate('/login');
            return;
        }

        const cachedData = getValidCachedProduits(familleUuid);
        if (!cachedData) {
            const ejecutarFetch = async () => {
                await fetchListeProduits();
            };
            void ejecutarFetch();
        }
    }, [familleUuid, navigate, fetchListeProduits]);
    const handleRetourner = () => {
        navigate('/dashboard');
    }

    const produitsParRecherche = useMemo(() => {
        const mots = normaliserTexte(recherche).split(/\s+/).filter(Boolean);
        if (mots.length === 0) return listeProduits;
        return listeProduits.filter((p) => {
            const nomNormalise = normaliserTexte(p.nom);
            return mots.every((mot) => nomNormalise.includes(mot));
        });
    }, [listeProduits, recherche]);

    const compteursCategories = useMemo(() => {
        const compteurs: Record<string, number> = { TOUS: produitsParRecherche.length };
        produitsParRecherche.forEach((p) => {
            compteurs[p.categorieProduit] = (compteurs[p.categorieProduit] || 0) + 1;
        });
        return compteurs;
    }, [produitsParRecherche]);

    const categoriesDisponibles = useMemo(() => {
        const presentes = new Set(listeProduits.map((p) => p.categorieProduit));
        return ['TOUS', ...Object.values(CategorieProduit).filter((cat) => presentes.has(cat))];
    }, [listeProduits]);

    const produitsFiltres = useMemo(() => {
        if (categorieSelectionnee === 'TOUS') return produitsParRecherche;
        return produitsParRecherche.filter((p) => p.categorieProduit === categorieSelectionnee);
    }, [produitsParRecherche, categorieSelectionnee]);

    const filtresActifs = recherche.trim() !== '' || categorieSelectionnee !== 'TOUS';

    const reinitialiserFiltres = () => {
        setRecherche('');
        setCategorieSelectionnee('TOUS');
    };
    
    return (
        <div className={"dashboard-screen"}>
            <div className="dashboard-titre flex flex-row gap-2">
                <Button
                    type="button"
                    variant="secondary"
                    size={"sm"}
                    onClick={handleRetourner}
                >
                    <svg className={"size-5"}>
                        <use href="/sprite.svg#arrowLeft" />
                    </svg>
                </Button>
                <h1>
                    Liste des produits</h1>
            </div>
            {error && (
                <div className={"dashboard-screen-enfant"}>
                    <p className="error">
                        {error}
                    </p>
                </div>
            )}
            {!error && (<>
                <div className={"dashboard-screen-enfant"}>
                    {listeProduits.length > 0 && (
                        <div className="space-y-2.5">
                            <div className="search-bar">
                                <svg className="size-5 text-blue-haze-600 absolute left-3 pointer-events-none">
                                    <use href="/sprite.svg#search" />
                                </svg>
                                <input
                                    type="search"
                                    value={recherche}
                                    onChange={(e) => setRecherche(e.target.value)}
                                    placeholder="Rechercher un produit..."
                                    aria-label="Rechercher un produit"
                                    className="search-bar-input"
                                />
                                {recherche && (
                                    <button
                                        type="button"
                                        onClick={() => setRecherche('')}
                                        aria-label="Effacer la recherche"
                                        className="absolute right-2.5 p-1 text-slate-400 hover:text-blue-haze-700 cursor-pointer transition-colors"
                                    >
                                        <svg className="size-4">
                                            <use href="/sprite.svg#xMark" />
                                        </svg>
                                    </button>
                                )}
                            </div>

                            <div className="w-full flex flex-row items-center gap-2 overflow-x-auto pb-1.5 px-0.5 select-none scrollbar-none">
                                {categoriesDisponibles.map((cat) => {
                                    const active = categorieSelectionnee === cat;
                                    const count = compteursCategories[cat] || 0;
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setCategorieSelectionnee(cat)}
                                            className={`filter-chip ${active ? 'filter-chip-active' : ''}`}
                                        >
                                            <span>{cat.toLowerCase().replace(/_/g, ' ')}</span>
                                            <span className={`filter-chip-badge ${active ? 'filter-chip-badge-active' : ''}`}>
                                                {count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {filtresActifs && (
                                <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                                    <span>
                                        {produitsFiltres.length} {produitsFiltres.length > 1 ? 'produits trouvés' : 'produit trouvé'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={reinitialiserFiltres}
                                        className="font-semibold text-blue-haze-600 hover:text-blue-haze-800 cursor-pointer transition-colors"
                                    >
                                        Réinitialiser
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {produitsFiltres.length > 0 ? (
                        [...produitsFiltres].reverse().map((produit) => (
                            <ItemProduit
                                key={produit.uuid}
                                produit={produit}
                                onSuccess={fetchListeProduits}
                            />
                        ))
                    ) : listeProduits.length === 0 ? (
                        <EmptyState
                            icon="shoppingCart"
                            title="Votre inventaire est vide"
                            description="Ajoutez votre premier produit pour commencer à suivre vos stocks et dates d'expiration."
                            actionLabel="Créer un produit"
                            onAction={() => navigate('/produits/creation')}
                        />
                    ) : (
                        <EmptyState
                            icon="search"
                            title="Aucun produit trouvé"
                            description={
                                recherche.trim()
                                    ? `Aucun produit ne correspond à « ${recherche.trim()} »${categorieSelectionnee !== 'TOUS' ? ` dans cette catégorie` : ''}.`
                                    : "Aucun produit dans cette catégorie pour le moment."
                            }
                            actionLabel="Réinitialiser les filtres"
                            actionVariant="outline"
                            onAction={reinitialiserFiltres}
                        />
                    )}
                </div>
            </>)}
        </div>
    );
};

export default ListeProduits;