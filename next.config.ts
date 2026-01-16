import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  async rewrites() {
    return [
      {
        source: '/agendamentos',
        destination: '/scheduling',
      },
      {
        source: '/logs',
        destination: '/log',
      },
      {
        source: '/clientes',
        destination: '/client',
      },
      {
        source: '/salas',
        destination: '/room',
      },
      {
        source: '/minha-conta',
        destination: '/myAccount',
      },
      {
        source: '/cadastro',
        destination: '/register',
      },
    ];
  },
};

export default nextConfig;
