'use client';

import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

import ClientCard from "../components/clients/ClientCard";
import ClientForm from "../components/clients/ClientForm";

export default function Clients() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: session } = useSession();
  const user = session?.user;
  const { isDarkMode } = useTheme();

  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return base44.entities.Client.filter({ created_by: user.id }, '-created_date');
    },
    enabled: !!user?.id,
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => {
      console.log("📤 Création du client avec les données :", data);
      return base44.entities.Client.create(data);
    },
    onSuccess: (result) => {
      console.log("✅ Client créé avec succès :", result);
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowForm(false);
      setEditingClient(null);
      setSuccessMessage("Client créé avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la création du client :", error);
      const errorMsg = error?.message || error?.response?.data?.message || "Erreur lors de la création du client. Vérifiez que tous les champs obligatoires sont remplis.";
      setErrorMessage(errorMsg);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      console.log("📤 Mise à jour du client", id, "avec les données :", data);
      return base44.entities.Client.update(id, data);
    },
    onSuccess: (result) => {
      console.log("✅ Client mis à jour avec succès :", result);
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowForm(false);
      setEditingClient(null);
      setSuccessMessage("Client mis à jour avec succès !");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 5000);
    },
    onError: (error) => {
      console.error("❌ Erreur lors de la mise à jour du client :", error);
      const errorMsg = error?.message || error?.response?.data?.message || "Erreur lors de la mise à jour du client.";
      setErrorMessage(errorMsg);
      setSuccessMessage("");
      setTimeout(() => setErrorMessage(""), 8000);
    },
  });

  const handleSubmit = (data) => {
    console.log("📝 Soumission du formulaire client :", data);
    
    // Validation côté client - uniquement le nom est obligatoire
    if (!data.nom) {
      setErrorMessage("Le nom est obligatoire !");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    if (editingClient) {
      updateMutation.mutate({ id: editingClient.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setShowForm(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const filteredClients = clients.filter(c =>
    c.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.ville?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.telephone?.includes(searchTerm)
  );

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-screen transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <div className={`animate-spin rounded-full h-12 w-12 border-b-2 transition-colors duration-300 ${
          isDarkMode ? 'border-blue-500' : 'border-blue-900'
        }`}></div>
      </div>
    );
  }

  return (
    <div className={`p-4 md:p-8 min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
        : 'bg-gradient-to-br from-slate-50 to-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors duration-300 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              Clients
            </h1>
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Gérez vos clients ({clients.length} client{clients.length > 1 ? 's' : ''})
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingClient(null);
              setShowForm(!showForm);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            className="bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouveau client
          </Button>
        </div>

        {/* Messages de succès et d'erreur */}
        {successMessage && (
          <Card className={`transition-colors duration-300 ${
            isDarkMode 
              ? 'border-emerald-700/50 bg-emerald-900/20' 
              : 'border-emerald-200 bg-emerald-50'
          }`}>
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle2 className={`w-5 h-5 flex-shrink-0 transition-colors duration-300 ${
                isDarkMode ? 'text-emerald-400' : 'text-emerald-600'
              }`} />
              <p className={`font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-emerald-300' : 'text-emerald-800'
              }`}>{successMessage}</p>
            </CardContent>
          </Card>
        )}

        {errorMessage && (
          <Card className={`transition-colors duration-300 ${
            isDarkMode 
              ? 'border-red-700/50 bg-red-900/20' 
              : 'border-red-200 bg-red-50'
          }`}>
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className={`w-5 h-5 flex-shrink-0 transition-colors duration-300 ${
                isDarkMode ? 'text-red-400' : 'text-red-600'
              }`} />
              <p className={`font-medium transition-colors duration-300 ${
                isDarkMode ? 'text-red-300' : 'text-red-800'
              }`}>{errorMessage}</p>
            </CardContent>
          </Card>
        )}

        {showForm && (
          <ClientForm
            client={editingClient}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingClient(null);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            isProcessing={createMutation.isPending || updateMutation.isPending}
          />
        )}

        <div className="relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors duration-300 ${
            isDarkMode ? 'text-slate-500' : 'text-slate-400'
          }`} />
          <Input
            placeholder="Rechercher un client..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 border transition-colors duration-300 ${
              isDarkMode 
                ? 'bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500' 
                : 'bg-white border-slate-200'
            }`}
          />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => (
            <ClientCard
              key={client.id}
              client={client}
              onEdit={handleEdit}
            />
          ))}
        </div>

        {filteredClients.length === 0 && (
          <div className="text-center py-20">
            <p className={`transition-colors duration-300 ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>Aucun client trouvé</p>
          </div>
        )}
      </div>
    </div>
  );
}