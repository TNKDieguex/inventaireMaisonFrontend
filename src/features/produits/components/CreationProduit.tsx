import {useEffect, useState} from 'react';
import Button from "../../../components/Button.tsx";
import EmptyState from "../../../components/EmptyState.tsx";
import ModalAddProduit from "./ModalAddProduit.tsx";
import type {CreateProduitDto} from "../types";
import axios from "axios";
import type {ErreurResponseDto} from "../../auth/types";
import {useNavigate} from "react-router-dom";
import {creerProduits} from "../../../utils/ProduitCache.ts";
import {getFamilleIdFromToken} from "../../../utils/jwtUtils.ts";

const CreationProduit = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [listeProduitsACreer, setListeProduitsACreer] = useState<CreateProduitDto[]>(() => {
        const listeProduits = sessionStorage.getItem('queue_produits_creation');
        return listeProduits ? JSON.parse(listeProduits) : [];
    });
    const [familleUuid] = useState<string | null>(() => {
        const token = localStorage.getItem('token');
        return token ? getFamilleIdFromToken(token) : null;
    });

    const [montrerModal, setMontrerModal] = useState(false);
    const [indexEnEdition, setIndexEnEdition] = useState<number | null>(null);

    const ouvrirModalAjout = () => {
        setIndexEnEdition(null);
        setMontrerModal(true);
    };

    const ouvrirModalEdition = (index: number) => {
        setIndexEnEdition(index);
        setMontrerModal(true);
    };

    const fermerModal = () => {
        setMontrerModal(false);
        setIndexEnEdition(null);
    };

    const handleSauvegarderDansQueue = (produit: CreateProduitDto) => {
        setError('');
        if (indexEnEdition !== null) {
            setListeProduitsACreer((prev) =>
                prev.map((item, idx) => (idx === indexEnEdition ? produit : item))
            );
        } else {
            setListeProduitsACreer((prev) => [...prev, produit]);
        }
    };

    const supprimerProduitListe = (pos: number) => {
        setListeProduitsACreer((prev) => prev.filter((_, idx) => idx !== pos));
    };

    const postProduits = async () => {
        if (listeProduitsACreer.length === 0 || isSubmitting) return;

        try {
            setError('');
            setIsSubmitting(true);
            await creerProduits(familleUuid, listeProduitsACreer);
            sessionStorage.removeItem('queue_produits_creation');
            setListeProduitsACreer([]);
            navigate("/dashboard");
        } catch (erreur: unknown) {
            if (axios.isAxiosError<ErreurResponseDto>(erreur)) {
                setError(erreur.response?.data?.message || 'Échec de la connexion. Veuillez réessayer.');
            } else {
                setError('Une erreur inattendue est survenue. Veuillez réessayer plus tard.');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRetourner = () => {
        navigate('/dashboard');
    };

    useEffect(() => {
        sessionStorage.setItem('queue_produits_creation', JSON.stringify(listeProduitsACreer));
    }, [listeProduitsACreer]);

    return (
        <div className="dashboard-screen h-full">
            <div className="dashboard-titre flex flex-row items-center gap-2">
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleRetourner}
                >
                    <svg className="size-5">
                        <use href="/sprite.svg#arrowLeft" />
                    </svg>
                </Button>
                <h1>Création de produits</h1>
            </div>

            {montrerModal && (
                <ModalAddProduit
                    switcherModal={fermerModal}
                    onSuccess={handleSauvegarderDansQueue}
                    initialValues={indexEnEdition !== null ? listeProduitsACreer[indexEnEdition] : undefined}
                />
            )}

            <div className="dashboard-screen-enfant min-h-0 flex-1">
                {error && <p className="error shrink-0">{error}</p>}

                {listeProduitsACreer.length === 0 ? (
                    <EmptyState
                        icon="add"
                        title="Aucun produit en attente"
                        description="Ajoutez un ou plusieurs produits à la liste avant de les enregistrer dans votre inventaire."
                        actionLabel="+ Ajouter un produit"
                        onAction={ouvrirModalAjout}
                    />
                ) : (
                    <div className="information-div flex-1 min-h-0 flex flex-col gap-4">
                        <div className="flex items-center justify-between border-b border-blue-haze-300 pb-2.5 shrink-0">
                            <div className="flex items-center gap-2">
                                <h2 className="texte text-base">Produits en attente</h2>
                                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-blue-haze-600 text-white">
                                    {listeProduitsACreer.length}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setListeProduitsACreer([])}
                                className="text-xs font-semibold text-red-haze-danger-700 hover:underline cursor-pointer"
                            >
                                Tout vider
                            </button>
                        </div>

                        <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
                            {listeProduitsACreer.map((prod, idx) => (
                                <div
                                    key={`${prod.nom}-${idx}`}
                                    className="flex flex-col gap-2 bg-blue-haze-50 p-3.5 rounded-xl border border-blue-haze-300/70 shadow-xs text-left"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="texte text-gray-900 capitalize truncate">
                                                {prod.nom}
                                            </p>
                                            <p className="sous-texte text-xs capitalize font-medium">
                                                {prod.categorieProduit.toString().toLowerCase().replace(/_/g, ' ')}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="sm"
                                                aria-label={`Modifier ${prod.nom}`}
                                                onClick={() => ouvrirModalEdition(idx)}
                                            >
                                                <svg className="size-4 text-blue-haze-700">
                                                    <use href="/sprite.svg#edit" />
                                                </svg>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="danger"
                                                size="sm"
                                                aria-label={`Supprimer ${prod.nom}`}
                                                onClick={() => supprimerProduitListe(idx)}
                                            >
                                                <svg className="size-4">
                                                    <use href="/sprite.svg#trash" />
                                                </svg>
                                            </Button>
                                        </div>
                                    </div>

                                    {prod.notes && (
                                        <p className="text-xs text-slate-600 italic bg-white/70 px-2.5 py-1 rounded-lg border-l-3 border-blue-haze-300">
                                            {prod.notes}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs font-medium text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <span className="produit-date">
                                                Qté : <strong className="text-slate-800">{prod.quantite}</strong>
                                            </span>
                                            <span className="produit-date">
                                                Min : <strong className="text-slate-800">{prod.quantiteMinimal}</strong>
                                            </span>
                                        </div>
                                        <span className="produit-date font-mono">
                                            DLC : {prod.dateLimiteConsommation}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5 pt-3 border-t border-blue-haze-300 shrink-0">
                            <Button
                                fullWidth
                                type="button"
                                variant="outline"
                                onClick={ouvrirModalAjout}
                            >
                                + Ajouter un autre produit
                            </Button>
                            <Button
                                fullWidth
                                type="button"
                                variant="primary"
                                disabled={isSubmitting}
                                onClick={postProduits}
                            >
                                {isSubmitting
                                    ? "Enregistrement..."
                                    : `Sauvegarder (${listeProduitsACreer.length})`}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CreationProduit;
