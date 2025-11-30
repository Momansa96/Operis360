'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, ArrowLeft, AlertCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rateLimitInfo, setRateLimitInfo] = useState<{remaining: number; limit: number} | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      // Gérer le rate limiting
      if (response.status === 429) {
        const retryAfter = response.headers.get('retry-after') || '300';
        setError(`Trop de tentatives. Veuillez réessayer dans ${Math.ceil(parseInt(retryAfter) / 60)} minutes.`);
        setRateLimitInfo({ remaining: 0, limit: 3 });
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Une erreur est survenue. Veuillez réessayer.');
        setLoading(false);
        return;
      }

      // Mettre à jour les infos de rate limit
      if (response.headers.get('x-ratelimit-remaining')) {
        setRateLimitInfo({
          remaining: parseInt(response.headers.get('x-ratelimit-remaining') || '0'),
          limit: parseInt(response.headers.get('x-ratelimit-limit') || '3'),
        });
      }

      setSuccess(true);
    } catch (error) {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">Operis360</CardTitle>
          </div>
          <CardDescription className="text-center">
            {success ? 'Email envoyé' : 'Réinitialiser votre mot de passe'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                Un email de réinitialisation a été envoyé à <strong>{email}</strong>.
                Vérifiez votre boîte de réception.
              </div>
              <div className="text-sm text-gray-600 text-center">
                Vous n'avez pas reçu l'email ? Vérifiez vos spams ou{' '}
                <button
                  onClick={() => setSuccess(false)}
                  className="text-blue-600 hover:underline font-semibold"
                >
                  réessayez
                </button>
              </div>
              <Link href="/login">
                <Button className="w-full" variant="outline">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Retour à la connexion
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {rateLimitInfo && rateLimitInfo.remaining <= 1 && rateLimitInfo.remaining > 0 && (
                  <div className="bg-orange-50 border border-orange-200 text-orange-700 px-4 py-3 rounded text-sm">
                    ⚠️ Attention : Dernière tentative avant blocage (5 minutes)
                  </div>
                )}

                <div className="text-sm text-gray-600 mb-4">
                  Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Envoi en cours...' : 'Envoyer le lien de réinitialisation'}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  href="/login"
                  className="text-sm text-gray-600 hover:text-blue-600 inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Retour à la connexion
                </Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}