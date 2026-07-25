'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const ERROR_MESSAGES: Record<string, string> = {
  invalid_state: "La demande de connexion a expiré ou n'est plus valide. Réessayez.",
  provider_error: 'Le réseau social a refusé la connexion. Réessayez dans quelques instants.',
  unsupported_provider: 'Ce réseau social n’est pas encore pris en charge.',
};

export function ConnectStatusBanner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const connected = searchParams.get('connected');
  const error = searchParams.get('error');

  if (!connected && !error) return null;

  const isSuccess = Boolean(connected);
  const message = isSuccess
    ? 'Compte connecté avec succès.'
    : (error && ERROR_MESSAGES[error]) || 'La connexion a échoué.';

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm',
        isSuccess
          ? 'border-success/30 bg-success/10 text-success'
          : 'border-destructive/30 bg-destructive/10 text-destructive',
      )}
    >
      {isSuccess ? (
        <CheckCircle2 className="h-4 w-4 shrink-0" />
      ) : (
        <AlertTriangle className="h-4 w-4 shrink-0" />
      )}
      <span className="flex-1">{message}</span>
      <button
        type="button"
        aria-label="Fermer"
        onClick={() => router.replace('/accounts')}
        className="shrink-0 opacity-70 hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
