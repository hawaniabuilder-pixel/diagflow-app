import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Indique à Next.js que la racine du projet est CE dossier (diagnostic-ia-clean),
  // et non le dossier parent C:\projets qui contient un autre package-lock.json.
  // Cela fait disparaître l'avertissement "Detected additional lockfiles" au démarrage.
  turbopack: {
    root: path.join(__dirname),
  },
  // En-têtes de sécurité envoyés avec chaque page :
  //  - le site ne peut pas être affiché dans un cadre d'un autre site (anti « clickjacking ») ;
  //  - le navigateur ne devine pas le type des fichiers ;
  //  - l'adresse complète (avec le lien secret d'un rapport) n'est jamais transmise aux sites externes ;
  //  - caméra, micro et position : refusés, sauf le micro pour Vizion lui-même (futur enregistrement d'entretien).
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
        ],
      },
    ];
  },
};

export default nextConfig;
