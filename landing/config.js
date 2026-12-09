/* ============================================================
   CONFIGURACIÓN DEL LANDING — editar solo este archivo
   ============================================================ */
window.SITE_CONFIG = {
  // WhatsApp: solo dígitos, con código de país (Chile = 56).
  // Número indicado como "Info. y número de teléfono": +56 9 2377 0665.
  // (El currículum trae otro: 56992100626.) Confirmar cuál es el de pacientes.
  whatsapp: "56923770665",
  phoneDisplay: "+56 9 2377 0665",

  // Instagram
  instagram: "https://www.instagram.com/dr.danielvalderrama/",

  // Centros de atención. Pega en `bookingUrl` el enlace de agendamiento de cada uno.
  // Si queda vacío (""), el botón "Agendar" abre WhatsApp con el centro ya indicado.
  centers: [
    {
      id: "portada",
      name: "Clínica Portada",
      address: "Av. Balmaceda 2648",
      city: "Antofagasta",
      bookingUrl: "",
      mapsQuery: "Clínica Portada, Av. Balmaceda 2648, Antofagasta"
    },
    {
      id: "bupa-baquedano",
      name: "Bupa · Centro Médico Baquedano",
      address: "General Manuel Baquedano 298",
      city: "Antofagasta",
      bookingUrl: "",
      mapsQuery: "Bupa Centro Médico Baquedano, General Manuel Baquedano 298, Antofagasta"
    },
    {
      id: "bupa-norte",
      name: "Bupa · Centro Médico Norte",
      address: "Av. Pedro Aguirre Cerda 8367",
      city: "Antofagasta",
      bookingUrl: "",
      mapsQuery: "Bupa Centro Médico Norte, Av. Pedro Aguirre Cerda 8367, Antofagasta"
    }
  ]
};
