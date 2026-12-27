import React from "react";
import Button from "./Button.tsx";

interface EmptyStateProps {
    icon: string;
    title: string;
    description: string;
    tone?: "default" | "success";
    actionLabel?: string;
    onAction?: () => void;
    actionVariant?: "primary" | "secondary" | "outline";
}

const EmptyState: React.FC<EmptyStateProps> = ({
    icon,
    title,
    description,
    tone = "default",
    actionLabel,
    onAction,
    actionVariant = "primary",
}) => {
    const iconWrapperClass =
        tone === "success"
            ? "bg-green-haze-500/20 text-green-haze-700 border-green-haze-500/40"
            : "bg-blue-haze-200/70 text-blue-haze-700 border-blue-haze-300";

    return (
        <div className="empty-state">
            <div className={`size-14 rounded-full border flex items-center justify-center ${iconWrapperClass}`}>
                <svg className="size-7">
                    <use href={`/sprite.svg#${icon}`} />
                </svg>
            </div>
            <div className="space-y-1 max-w-xs">
                <h2 className="text-base font-bold text-blue-haze-title">{title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
            </div>
            {actionLabel && onAction && (
                <div className="pt-1">
                    <Button type="button" variant={actionVariant} size="sm" onClick={onAction}>
                        {actionLabel}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default EmptyState;
