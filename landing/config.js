/* ============================================================
   CONFIGURACIÓN DEL LANDING — editar solo este archivo
   ============================================================ */
window.SITE_CONFIG = {
  // WhatsApp EXCLUSIVO para coordinación y planificación de cirugías (no para agendar consultas).
  // Solo dígitos, con código de país (Chile = 56).
  // Número indicado como "Info. y número de teléfono": +56 9 2377 0665.
  whatsapp: "56923770665",
  phoneDisplay: "+56 9 2377 0665",

  // Instagram
  instagram: "https://www.instagram.com/dr.danielvalderrama/",

  // Centros de atención. Pega en `bookingUrl` el enlace de agendamiento de cada uno.
  // Pegar aquí la URL del sitio web de cada clínica para agendar. Nunca usar WhatsApp para esto.
  // Mientras esté vacío, el botón aparece inactivo ("Enlace de agenda pendiente").
  centers: [
    {
      id: "portada",
      name: "Clínica Portada",
      address: "Av. Balmaceda 2648",
      city: "Antofagasta",
      bookingUrl: "https://clinicaportada.cl/traumatologia-y-ortopedia/",
      mapsQuery: "Clínica Portada, Av. Balmaceda 2648, Antofagasta"
    },
    {
      id: "bupa-baquedano",
      name: "Bupa · Centro Médico Baquedano",
      address: "General Manuel Baquedano 298",
      city: "Antofagasta",
      bookingUrl: "https://www.clinicabupaantofagasta.cl/centros-medicos-antofagasta/centro-medico-baquedano",
      mapsQuery: "Bupa Centro Médico Baquedano, General Manuel Baquedano 298, Antofagasta"
    },
    {
      id: "bupa-norte",
      name: "Bupa · Centro Médico Norte",
      address: "Av. Pedro Aguirre Cerda 8367",
      city: "Antofagasta",
      bookingUrl: "https://www.clinicabupaantofagasta.cl/centros-medicos-antofagasta/centro-medico-norte",
      mapsQuery: "Bupa Centro Médico Norte, Av. Pedro Aguirre Cerda 8367, Antofagasta"
    }
  ]
};
