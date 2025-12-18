'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createPageUrl } from "@/utils";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "@/contexts/ThemeContext";
import { LayoutDashboard, FileText, ShoppingCart, Users as UsersIcon, Package, FileText as FileTextIcon, CreditCard, Truck, ShoppingBag, DollarSign, PieChart, Settings, TrendingDown, LogOut, User, Shield, Landmark, Upload, Tag, Share2, Receipt, UserCog, History, Users, Briefcase } from "lucide-react";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAVIGATION_ITEMS = [
  {
    section: "Vue d'ensemble",
    items: [
      {
        title: "Tableau de bord",
        url: createPageUrl("TableauBordGeneral"),
        icon: PieChart,
      },
    ]
  },
  {
    section: "Achats & Dépenses",
    items: [
      {
        title: "Dashboard",
        url: createPageUrl("AchatsDepenses"),
        icon: ShoppingBag,
      },
      {
        title: "Enregistrer dépense",
        url: createPageUrl("Import"),
        icon: FileText,
      },
      {
        title: "Fournisseurs",
        url: createPageUrl("Fournisseurs"),
        icon: Truck,
      },
    ]
  },
  {
    section: "Ventes",
    items: [
      {
        title: "Dashboard Ventes",
        url: createPageUrl("VentesDashboard"),
        icon: ShoppingCart,
      },
      {
        title: "Clients",
        url: createPageUrl("Clients"),
        icon: UsersIcon,
      },
      {
        title: "Produits",
        url: createPageUrl("Produits"),
        icon: Package,
      },
      {
        title: "Catégories",
        url: createPageUrl("CategoriesProduits"),
        icon: Tag,
      },
      {
        title: "Devis & Factures",
        url: createPageUrl("Documents"),
        icon: FileTextIcon,
      },
    ]
  },
  {
    section: "Gestion",
    items: [
      {
        title: "Stock",
        url: createPageUrl("Stock"),
        icon: Package,
      },
      {
        title: "Trésorerie",
        url: createPageUrl("Tresorerie"),
        icon: DollarSign,
      },
      {
        title: "Emprunts",
        url: createPageUrl("Emprunts"),
        icon: Landmark,
      },
      {
        title: "Import / Export",
        url: "/import-export",
        icon: Upload,
      },
    ]
  },
  {
    section: "Business",
    items: [
      {
        title: "CRM",
        url: "/crm",
        icon: Users,
        disabled: true,
        comingSoon: true,
      },
      {
        title: "RH",
        url: "/rh",
        icon: Briefcase,
        disabled: true,
        comingSoon: true,
      },
    ]
  },
  {
    section: "Paramètres",
    items: [
      {
        title: "Configuration",
        url: createPageUrl("Configuration"),
        icon: Settings,
      },
      {
        title: "Historique MeCef",
        url: createPageUrl("HistoriqueMeCef"),
        icon: History,
      },
      {
        title: "Historique paiements",
        url: "/payment/history",
        icon: Receipt,
      },
      {
        title: "Affiliation",
        url: "/affiliation",
        icon: Share2,
      },
    ]
  }
];

const ADMIN_ITEMS = [
  {
    section: "Administration",
    items: [
      {
        title: "Gestion Utilisateurs",
        url: createPageUrl("GestionUtilisateurs"),
        icon: Shield,
      },
      {
        title: "Transactions",
        url: "/admin/transactions",
        icon: Receipt,
      },
      {
        title: "Comptes Commerciaux",
        url: "/admin/affiliates",
        icon: UserCog,
      },
    ]
  }
];

export default function Layout({ children, currentPageName }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { isDarkMode } = useTheme();
  const loading = status === "loading";
  const user = session?.user;

  useEffect(() => {
    // Redirect to login page if not authenticated and trying to access protected pages
    if (!loading && !user && currentPageName !== "HomePage" && currentPageName !== "Login") {
      router.push("/login");
      return;
    }

    // Redirect to pending-activation if user is authenticated but subscription is not active
    // Exception: admin users and pages in the allowed list
    const allowedPages = ["HomePage", "Login", "PendingActivation", "Checkout", "PaymentSuccess", "Pricing", "CGU", "Affiliation", "PaymentHistory"];
    if (!loading && user && user.role !== 'admin' && user.subscriptionStatus !== 'active') {
      if (!allowedPages.includes(currentPageName)) {
        router.push("/pending-activation");
      }
    }
  }, [user, loading, currentPageName, router]);

  const handleLogout = () => {
    signOut({ callbackUrl: '/login' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (currentPageName === "HomePage" || currentPageName === "Login" || currentPageName === "PendingActivation" || currentPageName === "Checkout" || currentPageName === "PaymentSuccess") {
    return children;
  }

  // Filtrer les items de navigation en fonction du rôle et du statut d'affilié
  let filteredNavigationItems = NAVIGATION_ITEMS.map(section => ({
    ...section,
    items: section.items.filter(item => {
      // Masquer le menu Affiliation si l'utilisateur n'est pas affilié
      if (item.title === "Affiliation" && !user?.isAffiliate) {
        return false;
      }
      return true;
    })
  })).filter(section => section.items.length > 0); // Supprimer les sections vides

  const allNavigationItems = user?.role === 'admin'
    ? [...filteredNavigationItems, ...ADMIN_ITEMS]
    : filteredNavigationItems;

  const subscriptionStatus = user?.subscriptionStatus;
  const isActive = subscriptionStatus === 'active' || user?.role === 'admin';
  const isPending = !isActive;

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --navy: #0f172a;
          --navy-light: #1e293b;
          --gold: #f59e0b;
          --green: #10b981;
        }
        
        /* Fix pour le mode dark - surcharge .bg-sidebar */
        .sidebar-dark-mode.bg-sidebar,
        .sidebar-dark-mode [data-sidebar] {
          background: transparent !important;
        }
        
        .sidebar-light-mode.bg-sidebar,
        .sidebar-light-mode [data-sidebar] {
          background: rgb(255 255 255) !important;
        }
        
        /* Scrollbar élégante et fine */
        * {
          scrollbar-width: thin;
          scrollbar-color: ${isDarkMode ? 'rgba(148, 163, 184, 0.3) transparent' : 'rgba(148, 163, 184, 0.2) transparent'};
        }
        
        *::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        *::-webkit-scrollbar-track {
          background: transparent;
        }
        
        *::-webkit-scrollbar-thumb {
          background: ${isDarkMode ? 'rgba(148, 163, 184, 0.3)' : 'rgba(148, 163, 184, 0.2)'};
          border-radius: 10px;
          transition: all 0.3s ease;
        }
        
        *:hover::-webkit-scrollbar-thumb {
          background: ${isDarkMode ? 'rgba(148, 163, 184, 0.6)' : 'rgba(100, 116, 139, 0.5)'};
        }
        
        *::-webkit-scrollbar-thumb:hover {
          background: ${isDarkMode ? 'rgba(148, 163, 184, 0.8)' : 'rgba(100, 116, 139, 0.7)'};
        }
        
        /* Animation smooth au scroll */
        * {
          scroll-behavior: smooth;
        }
        
        /* Fix pour les classes shadcn/ui en mode dark */
        ${isDarkMode ? `
          .bg-card {
            background-color: rgba(15, 23, 42, 0.5) !important;
            backdrop-filter: blur(12px) !important;
            border: 1px solid rgba(51, 65, 85, 0.5) !important;
          }
          
          .bg-white {
            background-color: rgba(15, 23, 42, 0.5) !important;
            backdrop-filter: blur(12px) !important;
            border: 1px solid rgba(51, 65, 85, 0.5) !important;
          }
          
          .text-card-foreground {
            color: rgb(241, 245, 249) !important;
          }
          
          .bg-muted {
            background-color: rgba(51, 65, 85, 0.5) !important;
          }
          
          .text-muted-foreground {
            color: rgb(148, 163, 184) !important;
          }
          
          .border {
            border-color: rgba(51, 65, 85, 0.5) !important;
          }
          
          .bg-background {
            background: linear-gradient(to bottom right, rgb(2, 6, 23), rgb(15, 23, 42)) !important;
          }
          
          .text-foreground {
            color: rgb(248, 250, 252) !important;
          }
          
          .bg-secondary {
            background-color: rgba(51, 65, 85, 0.5) !important;
          }
          
          .text-secondary-foreground {
            color: rgb(226, 232, 240) !important;
          }
          
          .bg-slate-50 {
            background-color: rgba(51, 65, 85, 0.3) !important;
          }
          
          .bg-slate-100 {
            background-color: rgba(51, 65, 85, 0.4) !important;
          }
          
          .bg-blue-50 {
            background-color: rgba(59, 130, 246, 0.1) !important;
          }
          
          .bg-blue-100 {
            background-color: rgba(59, 130, 246, 0.15) !important;
          }
          
          .bg-amber-50 {
            background-color: rgba(245, 158, 11, 0.1) !important;
          }
          
          .bg-amber-100 {
            background-color: rgba(245, 158, 11, 0.15) !important;
          }
          
          .bg-green-50 {
            background-color: rgba(16, 185, 129, 0.1) !important;
          }
          
          .bg-green-100 {
            background-color: rgba(16, 185, 129, 0.15) !important;
          }
          
          .bg-red-50 {
            background-color: rgba(239, 68, 68, 0.1) !important;
          }
          
          .bg-red-100 {
            background-color: rgba(239, 68, 68, 0.15) !important;
          }
          
          .bg-emerald-50 {
            background-color: rgba(16, 185, 129, 0.1) !important;
          }
          
          .bg-emerald-100 {
            background-color: rgba(16, 185, 129, 0.15) !important;
          }
          
          .bg-purple-50 {
            background-color: rgba(168, 85, 247, 0.1) !important;
          }
          
          .bg-purple-100 {
            background-color: rgba(168, 85, 247, 0.15) !important;
          }
          
          .bg-orange-50 {
            background-color: rgba(249, 115, 22, 0.1) !important;
          }
          
          .bg-orange-100 {
            background-color: rgba(249, 115, 22, 0.15) !important;
          }
          
          .text-slate-900 {
            color: rgb(241, 245, 249) !important;
          }
          
          .text-slate-800 {
            color: rgb(226, 232, 240) !important;
          }
          
          .text-slate-700 {
            color: rgb(203, 213, 225) !important;
          }
          
          .text-slate-600 {
            color: rgb(203, 213, 225) !important;
          }
          
          .text-slate-500 {
            color: rgb(148, 163, 184) !important;
          }
          
          .text-black {
            color: rgb(248, 250, 252) !important;
          }
          
          .text-gray-900 {
            color: rgb(241, 245, 249) !important;
          }
          
          .text-gray-800 {
            color: rgb(226, 232, 240) !important;
          }
          
          .text-gray-700 {
            color: rgb(203, 213, 225) !important;
          }
          
          .text-gray-600 {
            color: rgb(203, 213, 225) !important;
          }
          
          .text-gray-500 {
            color: rgb(148, 163, 184) !important;
          }
        ` : ''}
      `}</style>
      <div className={`min-h-screen flex w-full transition-colors duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' 
          : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <Sidebar 
          className={`border-r transition-colors duration-300 ${
            isDarkMode 
              ? 'sidebar-dark-mode border-slate-800/50 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950' 
              : 'sidebar-light-mode border-slate-200 bg-white'
          }`}
        >
          <SidebarHeader className={`border-b p-6 transition-colors duration-300 ${
            isDarkMode ? 'border-slate-800/50' : 'border-slate-100'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all duration-300 ${
                isDarkMode
                  ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-blue-500/50'
                  : 'bg-gradient-to-br from-blue-900 to-blue-700'
              }`}>
                <PieChart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className={`font-bold text-lg transition-colors duration-300 ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>Operis360</h2>
                <p className={`text-xs transition-colors duration-300 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-500'
                }`}>Gestion d'entreprise</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            {isPending && (
              <div className={`mb-4 p-3 rounded-lg shadow-sm transition-colors duration-300 ${
                isDarkMode
                  ? 'bg-gradient-to-r from-amber-900/30 to-orange-900/30 border-2 border-amber-700/50'
                  : 'bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300'
              }`}>
                <p className={`text-xs font-bold mb-1 flex items-center gap-1 transition-colors duration-300 ${
                  isDarkMode ? 'text-amber-400' : 'text-amber-900'
                }`}>
                  <span className="text-base">⚠️</span> Compte non actif
                </p>
                <p className={`text-xs mb-3 transition-colors duration-300 ${
                  isDarkMode ? 'text-amber-300' : 'text-amber-700'
                }`}>
                  Activez votre abonnement pour accéder à toutes les fonctionnalités
                </p>
                <Link href="/pricing">
                  <Button
                    size="sm"
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold"
                  >
                    <CreditCard className="w-3 h-3 mr-2" />
                    Activer maintenant
                  </Button>
                </Link>
              </div>
            )}

            {allNavigationItems.map((section, idx) => (
              <SidebarGroup key={idx}>
                <SidebarGroupLabel className={`text-xs font-semibold uppercase tracking-wider px-3 py-3 transition-colors duration-300 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  {section.section}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {section.items.map((item) => {
                      // Les items admin ne sont jamais désactivés
                      const isAdminSection = section.section === "Administration";
                      const isDisabled = (isPending && !isAdminSection) || item.disabled;
                      const isComingSoon = item.comingSoon;
                      
                      const handleComingSoonClick = (e) => {
                        if (isComingSoon) {
                          e.preventDefault();
                          toast.info(`${item.title} sera bientôt disponible !`, {
                            description: "Cette fonctionnalité est en cours de développement.",
                            duration: 3000,
                          });
                        }
                      };
                      
                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton
                            asChild={!isDisabled}
                            disabled={isDisabled && !isComingSoon}
                            className={`transition-all duration-300 rounded-xl mb-1 ${
                              isDisabled
                                ? isDarkMode
                                  ? 'opacity-50 cursor-pointer bg-slate-800/30 text-slate-500 hover:bg-slate-800/50'
                                  : 'opacity-50 cursor-pointer bg-slate-50 text-slate-400 hover:bg-slate-100'
                                : pathname === item.url
                                ? isDarkMode
                                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:text-white shadow-lg shadow-blue-500/30'
                                  : 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-900 hover:text-blue-900 shadow-md font-semibold'
                                : isDarkMode
                                ? 'text-slate-300 hover:bg-slate-800/50 hover:text-blue-400'
                                : 'text-slate-600 hover:bg-blue-50 hover:text-blue-900'
                            }`}
                          >
                            {isDisabled && isComingSoon ? (
                              <div 
                                onClick={handleComingSoonClick} 
                                className="flex items-center justify-between gap-3 px-4 py-3 w-full"
                              >
                                <div className="flex items-center gap-3">
                                  <item.icon className="w-5 h-5" />
                                  <span className="font-medium">{item.title}</span>
                                </div>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                  isDarkMode 
                                    ? 'bg-amber-900/50 text-amber-400 border border-amber-700/50' 
                                    : 'bg-amber-100 text-amber-700 border border-amber-300'
                                }`}>
                                  Bientôt
                                </span>
                              </div>
                            ) : isDisabled ? (
                              <div className="flex items-center gap-3 px-4 py-3">
                                <item.icon className="w-5 h-5" />
                                <span className="font-medium">{item.title}</span>
                              </div>
                            ) : (
                              <Link href={item.url} className="flex items-center gap-3 px-4 py-3">
                                <item.icon className="w-5 h-5" />
                                <span className="font-medium">{item.title}</span>
                              </Link>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter className={`p-4 border-t transition-colors duration-300 ${
            isDarkMode ? 'border-slate-800/50' : 'border-slate-100'
          }`}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className={`w-full justify-start transition-colors duration-300 ${
                    isDarkMode 
                      ? 'hover:bg-slate-800/50' 
                      : 'hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3 w-full">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      isDarkMode
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-blue-500/30'
                        : 'bg-gradient-to-br from-blue-900 to-blue-700'
                    }`}>
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className={`text-sm font-medium transition-colors duration-300 ${
                        isDarkMode ? 'text-white' : 'text-slate-900'
                      }`}>
                        {user?.name || 'Utilisateur'}
                      </p>
                      <p className={`text-xs truncate transition-colors duration-300 ${
                        isDarkMode ? 'text-slate-400' : 'text-slate-500'
                      }`}>
                        {user?.email}
                      </p>
                      {isPending && (
                        <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold rounded transition-colors duration-300 ${
                          isDarkMode 
                            ? 'bg-amber-900/30 text-amber-400' 
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          Non activé
                        </span>
                      )}
                    </div>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={createPageUrl("Configuration")} className="cursor-pointer">
                    <Settings className="w-4 h-4 mr-2" />
                    Paramètres
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="text-red-600 focus:text-red-600 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className={`border-b px-6 py-4 md:hidden transition-colors duration-300 ${
            isDarkMode
              ? 'bg-gradient-to-r from-slate-950 to-slate-900 border-slate-800/50'
              : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-4">
              <SidebarTrigger className={`p-2 rounded-lg transition-colors duration-300 ${
                isDarkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-100'
              }`} />
              <h1 className={`text-xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>Operis360</h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}