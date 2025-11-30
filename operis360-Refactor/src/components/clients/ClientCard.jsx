import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Building2, Pencil, MessageCircle } from 'lucide-react';
import { WhatsAppQuickSend } from '../integrations/WhatsAppIntegration';

export default function ClientCard({ client, onEdit }) {
  return (
    <Card className="hover:shadow-lg transition-all duration-300 border-slate-200">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {client.nom?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <CardTitle className="text-lg">
                {client.prenom ? `${client.prenom} ${client.nom}` : client.nom}
              </CardTitle>
              <Badge variant="outline" className="mt-1">
                {client.type_client}
              </Badge>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(client)}
            className="text-slate-400 hover:text-slate-600"
          >
            <Pencil className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {client.email && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Mail className="w-4 h-4" />
            <span className="truncate">{client.email}</span>
          </div>
        )}
        {client.telephone && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="w-4 h-4" />
              <span>{client.telephone}</span>
            </div>
            <WhatsAppQuickSend 
              phoneNumber={client.telephone} 
              buttonText=""
              size="sm"
            />
          </div>
        )}
        {client.ville && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="w-4 h-4" />
            <span>{client.ville}</span>
          </div>
        )}
        {client.siret && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{client.siret}</span>
          </div>
        )}
        {client.remise_habituelle > 0 && (
          <div className="mt-3 p-2 bg-emerald-50 rounded-lg">
            <p className="text-xs text-emerald-700 font-medium">
              Remise habituelle : {client.remise_habituelle}%
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}