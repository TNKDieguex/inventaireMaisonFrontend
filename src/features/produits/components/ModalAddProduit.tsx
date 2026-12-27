import Button from "../../../components/Button.tsx";
import Modal from "../../../components/Modal.tsx";
import {CategorieProduit, type CreateProduitDto} from "../types";
import React, {type SyntheticEvent, useState} from "react";
import FormInputs from "../../../components/FormInputs.tsx";
import DateExpirationInput from "./DateExpirationInput.tsx";

interface ModalAddProduitProps {
    switcherModal: () => void;
    onSuccess: (produit: CreateProduitDto) => void;
    initialValues?: CreateProduitDto;
}

const ModalAddProduit = ({switcherModal, onSuccess, initialValues}: ModalAddProduitProps) => {
    const [error, setError] = useState('');
    const isEditMode = Boolean(initialValues);

    const [values, setValues] = useState<CreateProduitDto>(
        initialValues
            ? { ...initialValues, notes: initialValues.notes || '' }
            : {
                nom: '',
                categorieProduit: CategorieProduit.AUTRES,
                quantite: 0,
                quantiteMinimal: 0,
                dateLimiteConsommation: '',
                notes: '',
            }
    );

    const inputs = [
        { id: 1, name: "nom" as const, type: "text", placeholder: "Ex: Lait", label: "Nom" },
        { id: 2, name: "categorieProduit" as const, type: "select", placeholder: "", label: "Catégorie", options: Object.values(CategorieProduit) },
        { id: 3, name: "quantite" as const, type: "number", placeholder: "0", label: "Quantité" },
        { id: 4, name: "quantiteMinimal" as const, type: "number", placeholder: "0", label: "Quantité Minimale" },
        { id: 5, name: "notes" as const, type: "text", placeholder: '', label: "Notes (Facultatif)", maxLength: 100 }
    ];

    const hanldeAjouterProduitListe = (e: SyntheticEvent<HTMLFormElement>)=>{
        e.preventDefault();
        if (values.quantite == null || values.quantiteMinimal == null ||
            values.dateLimiteConsommation == '' || values.nom == '' ||
            values.categorieProduit == null){
            setError("Veuillez remplir tous les champs.");
            return;}
        if (values.quantiteMinimal <= 0) {
            setError("La quantité minimal doit être supérieure à zéro.");
            return;}
        if (values.nom.length < 3){
            setError("Le nom du produit doit contenir au moins 3 caractères.");
            return;}
        if (values.nom.length > 50){
            setError("Le nom du produit ne doit pas dépasser 50 caractères.");
            return;}
        if (values.notes && values.notes.length > 100){
            setError("Les notes ne doivent pas dépasser 100 caractères.");
            return;
        }

        onSuccess(values);
        switcherModal();
    }
    const onchange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const fieldName = e.target.name as keyof CreateProduitDto;
        setValues({ ...values, [fieldName]: e.target.value });
    }
    const handleDateChange = (dateISO: string) => {
        setValues((prev) => ({ ...prev, dateLimiteConsommation: dateISO }));
    }


    return (
        <Modal
            title={isEditMode ? "Modifier le produit" : "Ajouter un produit"}
            onClose={switcherModal}
            zIndexClass="z-50"
            footer={
                <>
                    {error && <p className="error text-center">{error}</p>}
                    <div className="flex flex-row gap-2">
                        <Button variant="primary" type="submit" form="add-produit-form" fullWidth>
                            Confirmer
                        </Button>
                        <Button variant="outline" type="button" fullWidth onClick={switcherModal}>
                            Annuler
                        </Button>
                    </div>
                </>
            }
        >
            <form id="add-produit-form" onSubmit={hanldeAjouterProduitListe} className="forms-style">
                {inputs.slice(0, 4).map((input) => (
                    <FormInputs
                        key={input.id}
                        placeholder={input.placeholder}
                        type={input.type}
                        value={values[input.name]}
                        onChange={onchange}
                        name={input.name}
                        label={input.label}
                        maxLength={input.maxLength}
                        options={input.options}
                    />
                ))}
                <DateExpirationInput
                    value={values.dateLimiteConsommation}
                    onChange={handleDateChange}
                />
                {inputs.slice(4).map((input) => (
                    <FormInputs
                        key={input.id}
                        placeholder={input.placeholder}
                        type={input.type}
                        value={values[input.name]}
                        onChange={onchange}
                        name={input.name}
                        label={input.label}
                        maxLength={input.maxLength}
                        options={input.options}
                    />
                ))}
            </form>
        </Modal>
    );
};

export default ModalAddProduit;