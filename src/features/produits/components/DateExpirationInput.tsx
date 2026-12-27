import React, { useState } from "react";
import FormInputs from "../../../components/FormInputs.tsx";
import {
    calculerDatesNotification,
    DELAI_ALERTE_JOURS,
    type UniteNotification,
} from "../../../utils/ExportMethodes.ts";

type ModeDate = "date" | "notification";

const UNITES_NOTIFICATION: UniteNotification[] = ["jours", "semaines", "mois"];

interface DateExpirationInputProps {
    value: string;
    onChange: (dateISO: string) => void;
    placeholder?: string;
}

const DateExpirationInput = ({
    value,
    onChange,
    placeholder = "",
}: DateExpirationInputProps) => {
    const [mode, setMode] = useState<ModeDate>("date");
    const [delai, setDelai] = useState<string>("1");
    const [unite, setUnite] = useState<UniteNotification>("semaines");

    const delaiNumerique = Number(delai);
    const delaiValide = delai !== "" && Number.isInteger(delaiNumerique) && delaiNumerique > 0;
    const preview = delaiValide ? calculerDatesNotification(delaiNumerique, unite) : null;

    const appliquerNotification = (nouveauDelai: string, nouvelleUnite: UniteNotification) => {
        const valeurNum = Number(nouveauDelai);
        if (nouveauDelai !== "" && Number.isInteger(valeurNum) && valeurNum > 0) {
            const { dateLimiteConsommation } = calculerDatesNotification(valeurNum, nouvelleUnite);
            onChange(dateLimiteConsommation);
        } else {
            onChange("");
        }
    };

    const handleChangeMode = (nouveauMode: ModeDate) => {
        if (nouveauMode === mode) return;
        setMode(nouveauMode);
        if (nouveauMode === "notification") {
            appliquerNotification(delai, unite);
        }
    };

    const handleDelaiChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const nouvelleValeur = e.target.value;
        setDelai(nouvelleValeur);
        appliquerNotification(nouvelleValeur, unite);
    };

    const handleUniteChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const nouvelleUnite = e.target.value as UniteNotification;
        setUnite(nouvelleUnite);
        appliquerNotification(delai, nouvelleUnite);
    };

    return (
        <div className="w-full">
            <div className="date-mode-toggle" role="group" aria-label="Mode de date limite">
                <button
                    type="button"
                    onClick={() => handleChangeMode("date")}
                    className={`date-mode-btn ${mode === "date" ? "date-mode-btn-active" : ""}`}
                >
                    Date précise
                </button>
                <button
                    type="button"
                    onClick={() => handleChangeMode("notification")}
                    className={`date-mode-btn ${mode === "notification" ? "date-mode-btn-active" : ""}`}
                >
                    Rappel dans...
                </button>
            </div>

            {mode === "date" ? (
                <FormInputs
                    placeholder={placeholder}
                    type="date"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    name="dateLimiteConsommation"
                    label="Date Limite De Consommation"
                />
            ) : (
                <div className="w-full">
                    <FormInputs
                        placeholder="1"
                        type="number"
                        value={delai}
                        onChange={handleDelaiChange}
                        name="delaiNotification"
                        label="Délai"
                    />
                    <FormInputs
                        placeholder="semaines"
                        type="select"
                        value={unite}
                        onChange={handleUniteChange}
                        name="uniteNotification"
                        label="Unité"
                        options={UNITES_NOTIFICATION}
                    />

                    {preview ? (
                        <div className="date-preview-box">
                            <p>
                                <span className="font-semibold text-blue-haze-800">Alerte le :</span>{" "}
                                <span className="font-mono font-bold text-blue-haze-title">
                                    {preview.dateAlerte}
                                </span>
                            </p>
                            <p className="text-slate-500">
                                DLC enregistrée :{" "}
                                <span className="font-mono">{preview.dateLimiteConsommation}</span>{" "}
                                (+{DELAI_ALERTE_JOURS} j)
                            </p>
                        </div>
                    ) : (
                        <p className="date-preview-box text-red-600">
                            Veuillez saisir un délai entier supérieur à 0.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default DateExpirationInput;
