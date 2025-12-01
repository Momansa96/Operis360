"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Clock, RefreshCw } from "lucide-react";

function RateLimitContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const retryAfter = parseInt(searchParams.get("retryAfter") || "60");
  const callbackUrl = searchParams.get("callbackUrl") || "/login";

  const [timeRemaining, setTimeRemaining] = useState(retryAfter);
  const [canRetry, setCanRetry] = useState(false);

  useEffect(() => {
    if (timeRemaining <= 0) {
      setCanRetry(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanRetry(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const handleRetry = () => {
    router.push(callbackUrl);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        {/* Icône d'alerte */}
        <div className="mb-6 flex justify-center">
          <div className="bg-red-100 rounded-full p-4">
            <AlertTriangle className="w-12 h-12 text-red-600" />
          </div>
        </div>

        {/* Titre */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Trop de tentatives
        </h1>

        {/* Message explicatif */}
        <p className="text-gray-600 mb-8">
          Vous avez effectué trop de requêtes en peu de temps. Par mesure de
          sécurité, veuillez patienter avant de réessayer.
        </p>

        {/* Compteur */}
        {!canRetry ? (
          <div className="bg-gradient-to-br from-orange-100 to-red-100 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Clock className="w-6 h-6 text-red-600" />
              <span className="text-sm font-medium text-gray-700">
                Temps d'attente restant
              </span>
            </div>
            <div className="text-5xl font-bold text-red-600 mb-2">
              {formatTime(timeRemaining)}
            </div>
            <div className="w-full bg-white rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-1000 ease-linear"
                style={{
                  width: `${((retryAfter - timeRemaining) / retryAfter) * 100}%`,
                }}
              />
            </div>
          </div>
        ) : (
          <div className="bg-green-50 rounded-xl p-6 mb-6 border border-green-200">
            <p className="text-green-700 font-medium mb-4">
              Vous pouvez maintenant réessayer !
            </p>
            <button
              onClick={handleRetry}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              <RefreshCw className="w-5 h-5" />
              Réessayer maintenant
            </button>
          </div>
        )}

        {/* Informations supplémentaires */}
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Conseil :</span> Cette limite protège
            votre compte contre les accès non autorisés. Si le problème
            persiste, contactez le support.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RateLimitExceededPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    }>
      <RateLimitContent />
    </Suspense>
  );
}