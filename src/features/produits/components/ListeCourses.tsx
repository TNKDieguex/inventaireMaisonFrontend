import React, { type SyntheticEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from "react-router-dom";
import type { ManualItem, ProduitDto, ShoppingListItem } from '../types';
import {
    getFamilleIdFromToken,
    getShoppingListFromCache,
    getValidCachedProduits,
    saveShoppingListToCache,
} from '../../../utils/jwtUtils';
import { fetchAndCacheProduits } from "../../../utils/ProduitCache.ts";
import {
    calculerJoursRestants,
    estProduitUrgent,
    formatCategorie,
} from "../../../utils/ExportMethodes.ts";
import Button from '../../../components/Button';
import EmptyState from '../../../components/EmptyState';
import FormInputs from '../../../components/FormInputs';
import Modal from '../../../components/Modal';

const ListeCourses = () => {
    const navigate = useNavigate();
    const [familleUuid] = useState<string | null>(() => {
        const token = localStorage.getItem('token');
        return token ? getFamilleIdFromToken(token) : null;
    });

    const [checkedItems, setCheckedItems] = useState<Set<string>>(() => {
        if (!familleUuid) return new Set();
        const { checkedItems: savedChecked } = getShoppingListFromCache(familleUuid);
        return new Set(savedChecked);
    });

    const [manualItems, setManualItems] = useState<ManualItem[]>(() => {
        if (!familleUuid) return [];
        const { manualItems: savedManual } = getShoppingListFromCache(familleUuid);
        return savedManual;
    });

    const [urgentItems, setUrgentItems] = useState<(ProduitDto & { id: string })[]>(() => {
        const cached = getValidCachedProduits(familleUuid) || [];
        return cached.filter(estProduitUrgent).map((p) => ({ ...p, id: p.uuid }));
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [formItem, setFormItem] = useState({ nom: '', quantite: '1' });
    const [formError, setFormError] = useState('');

    useEffect(() => {
        if (!familleUuid) return;
        const cached = getValidCachedProduits(familleUuid);
        if (cached) return;

        let active = true;
        fetchAndCacheProduits(familleUuid)
            .then((produits) => {
                if (!active) return;
                setUrgentItems(produits.filter(estProduitUrgent).map((p) => ({ ...p, id: p.uuid })));
            })
            .catch(() => {
                // Keep manual items accessible even if network fetch fails
            });

        return () => {
            active = false;
        };
    }, [familleUuid]);

    useEffect(() => {
        if (!familleUuid) return;
        saveShoppingListToCache(familleUuid, manualItems, checkedItems);
    }, [familleUuid, manualItems, checkedItems]);

    const shoppingList: ShoppingListItem[] = useMemo(
        () => [...urgentItems, ...manualItems],
        [urgentItems, manualItems]
    );

    const sortedList = useMemo(() => {
        return [...shoppingList].sort((a, b) => {
            const aChecked = checkedItems.has(a.id);
            const bChecked = checkedItems.has(b.id);
            if (aChecked === bChecked) return 0;
            return aChecked ? 1 : -1;
        });
    }, [shoppingList, checkedItems]);

    const checkedCount = useMemo(
        () => shoppingList.filter((item) => checkedItems.has(item.id)).length,
        [shoppingList, checkedItems]
    );

    const handleCheck = (id: string) => {
        setCheckedItems((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const ouvrirModalAjout = () => {
        setEditingItemId(null);
        setFormItem({ nom: '', quantite: '1' });
        setFormError('');
        setIsModalOpen(true);
    };

    const ouvrirModalEdition = (item: ManualItem) => {
        setEditingItemId(item.id);
        setFormItem({ nom: item.nom, quantite: String(item.quantite) });
        setFormError('');
        setIsModalOpen(true);
    };

    const fermerModal = () => {
        setIsModalOpen(false);
        setEditingItemId(null);
        setFormError('');
    };

    const handleSubmitModal = (e: SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        const nomNettoye = formItem.nom.trim();
        const quantiteNum = Number(formItem.quantite);

        if (!nomNettoye) {
            setFormError("Veuillez saisir le nom du produit.");
            return;
        }
        if (!Number.isFinite(quantiteNum) || quantiteNum <= 0) {
            setFormError("La quantité doit être supérieure à zéro.");
            return;
        }

        if (editingItemId) {
            setManualItems((prev) =>
                prev.map((item) =>
                    item.id === editingItemId
                        ? { ...item, nom: nomNettoye, quantite: quantiteNum }
                        : item
                )
            );
        } else {
            const newManualItem: ManualItem = {
                id: `manual-${Date.now()}`,
                nom: nomNettoye,
                quantite: quantiteNum,
                manual: true,
            };
            setManualItems((prev) => [...prev, newManualItem]);
        }

        fermerModal();
    };

    const handleRemoveManualItem = (id: string) => {
        setManualItems((prev) => prev.filter((item) => item.id !== id));
        setCheckedItems((prev) => {
            if (!prev.has(id)) return prev;
            const next = new Set(prev);
            next.delete(id);
            return next;
        });
        if (editingItemId === id) {
            fermerModal();
        }
    };

    const handleResetList = () => {
        setCheckedItems(new Set());
        setManualItems([]);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormItem((prev) => ({ ...prev, [name]: value }));
    };

    const canReset = manualItems.length > 0 || checkedCount > 0;

    return (
        <div className="dashboard-screen h-full">
            <div className="dashboard-titre flex flex-row items-center gap-2">
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate('/dashboard')}
                >
                    <svg className="size-5">
                        <use href="/sprite.svg#arrowLeft" />
                    </svg>
                </Button>
                <h1>Liste de courses</h1>
            </div>

            {isModalOpen && (
                <Modal
                    title={editingItemId ? "Modifier l'article" : "Ajouter à la liste"}
                    onClose={fermerModal}
                    zIndexClass="z-50"
                    headerExtra={
                        editingItemId ? (
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-xs font-semibold text-blue-haze-700">
                                    Article ajouté manuellement
                                </span>
                                <Button
                                    type="button"
                                    variant="danger"
                                    size="sm"
                                    aria-label="Supprimer cet article"
                                    onClick={() => handleRemoveManualItem(editingItemId)}
                                >
                                    <svg className="size-4">
                                        <use href="/sprite.svg#trash" />
                                    </svg>
                                </Button>
                            </div>
                        ) : undefined
                    }
                    footer={
                        <>
                            {formError && <p className="error text-center">{formError}</p>}
                            <div className="flex flex-row gap-2">
                                <Button type="submit" form="shopping-item-form" variant="primary" fullWidth>
                                    Confirmer
                                </Button>
                                <Button type="button" variant="outline" fullWidth onClick={fermerModal}>
                                    Annuler
                                </Button>
                            </div>
                        </>
                    }
                >
                    <form id="shopping-item-form" onSubmit={handleSubmitModal} className="forms-style">
                        <FormInputs
                            label="Nom du produit"
                            name="nom"
                            type="text"
                            placeholder="Ex: Tomates"
                            value={formItem.nom}
                            onChange={handleFormChange}
                            maxLength={50}
                        />
                        <FormInputs
                            label="Quantité"
                            name="quantite"
                            type="number"
                            placeholder="1"
                            value={formItem.quantite}
                            onChange={handleFormChange}
                        />
                    </form>
                </Modal>
            )}

            <div className="dashboard-screen-enfant min-h-0 flex-1">
                {sortedList.length === 0 ? (
                    <EmptyState
                        icon="shoppingCart"
                        tone="success"
                        title="Liste de courses vide"
                        description="Tout est sous contrôle ! Aucun produit urgent à acheter pour le moment."
                        actionLabel="+ Ajouter un produit"
                        onAction={ouvrirModalAjout}
                    />
                ) : (
                    <div className="information-div flex-1 min-h-0 flex flex-col gap-4">
                        <div className="flex items-center justify-between border-b border-blue-haze-300 pb-2.5 shrink-0">
                            <div className="flex items-center gap-2">
                                <h2 className="texte text-base">Articles à acheter</h2>
                                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-blue-haze-600 text-white">
                                    {checkedCount}/{sortedList.length}
                                </span>
                            </div>
                            {canReset && (
                                <button
                                    type="button"
                                    onClick={handleResetList}
                                    className="text-xs font-semibold text-red-haze-danger-700 hover:underline cursor-pointer"
                                >
                                    Réinitialiser
                                </button>
                            )}
                        </div>

                        <ul className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1 p-0 m-0 list-none">
                            {sortedList.map((item) => {
                                const isChecked = checkedItems.has(item.id);
                                const isManual = 'manual' in item && item.manual;
                                const produitUrgent = !isManual ? (item as ProduitDto) : null;
                                const joursRestants = produitUrgent?.dateLimiteConsommation
                                    ? calculerJoursRestants(produitUrgent.dateLimiteConsommation)
                                    : null;

                                return (
                                    <li
                                        key={item.id}
                                        className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-all duration-200 shadow-xs text-left ${
                                            isChecked
                                                ? 'bg-blue-haze-100/60 border-blue-haze-200 opacity-55'
                                                : 'bg-blue-haze-50 border-blue-haze-300/70'
                                        }`}
                                    >
                                        <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => handleCheck(item.id)}
                                                className="size-5 shrink-0 rounded border-blue-haze-400 text-blue-haze-600 focus:ring-blue-haze-500 cursor-pointer accent-blue-haze-600"
                                            />
                                            <div className="flex flex-col min-w-0">
                                                <span
                                                    className={`font-semibold text-sm capitalize truncate ${
                                                        isChecked ? 'line-through text-slate-400' : 'text-gray-900'
                                                    }`}
                                                >
                                                    {item.nom}
                                                </span>
                                                <span className="text-xs text-blue-haze-600 font-medium truncate">
                                                    {isManual
                                                        ? 'Ajout manuel'
                                                        : formatCategorie(produitUrgent!.categorieProduit)}
                                                </span>
                                            </div>
                                        </label>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <div className="flex flex-col items-end gap-1">
                                                <span className="produit-date text-xs font-medium">
                                                    Qté : <strong className="text-slate-800">{item.quantite}</strong>
                                                </span>
                                                {joursRestants !== null && (
                                                    <span
                                                        className={`text-[10px] font-bold ${
                                                            isChecked
                                                                ? 'produit-date'
                                                                : joursRestants <= 0
                                                                    ? 'produit-perime'
                                                                    : 'produit-proche'
                                                        }`}
                                                    >
                                                        {joursRestants <= 0
                                                            ? 'Périmé'
                                                            : `Exp : ${produitUrgent!.dateLimiteConsommation}`}
                                                    </span>
                                                )}
                                            </div>

                                            {isManual && (
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="sm"
                                                    aria-label={`Modifier ${item.nom}`}
                                                    onClick={() => ouvrirModalEdition(item)}
                                                >
                                                    <svg className="size-4 text-blue-haze-700">
                                                        <use href="/sprite.svg#edit" />
                                                    </svg>
                                                </Button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        <div className="pt-3 border-t border-blue-haze-300 shrink-0">
                            <Button type="button" variant="primary" fullWidth onClick={ouvrirModalAjout}>
                                + Ajouter un produit
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ListeCourses;
