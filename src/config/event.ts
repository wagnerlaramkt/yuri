/**
 * CONFIGURAÇÃO CENTRAL DO CONVITE — ANIVERSÁRIO DO YURI
 * Edite facilmente os textos, data, horário, local, link do mapa e fotos aqui.
 */

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface GiftCategory {
  id: 'roupas' | 'calcados' | 'futebol' | 'brinquedos';
  title: string;
  items: string[];
}

export const EVENT_CONFIG = {
  hero: {
    eyebrow: 'UMA GRANDE COMEMORAÇÃO ESTÁ CHEGANDO!',
    title: 'VOCÊ ESTÁ CONVOCADO!',
    name: 'YURI',
    ageLabel: 'Aniversário de 6 anos',
    subtitle: 'Prepare-se para comemorar esse dia especial com a gente!',
    ctaLabel: 'CONFIRMAR PRESENÇA',
    stadiumImage: '/images/arena-da-baixada.jpg',
    stadiumAlt: 'Arena da Baixada iluminada em Curitiba para o dia de jogo do Yuri',
  },
  event: {
    sectionTitle: 'NOSSO DIA DE JOGO',
    birthdayPerson: 'Yuri',
    date: '24/01/27',
    time: '10:00',
    location: 'Chácara Aurora - FRG',
    mapUrl: 'https://www.google.com/maps?q=-25.7004267,-49.2523567&z=17&hl=pt-BR',
    mapButtonLabel: 'VER LOCALIZAÇÃO',
  },
  gifts: {
    sectionTitle: 'QUER PRESENTEAR O YURI?',
    intro:
      'Sua presença é o nosso maior presente! Mas, se quiser presentear o Yuri, separamos algumas ideias do que ele gosta.',
    categories: [
      {
        id: 'roupas',
        title: 'ROUPAS',
        items: [
          'Roupas tamanho 8 anos.',
          'Pijamas de super-heróis.',
          'Roupas de Frio.',
          'Conjuntos.',
        ],
      },
      {
        id: 'calcados',
        title: 'CALÇADOS',
        items: ['Número 27/28.'],
      },
      {
        id: 'futebol',
        title: 'FUTEBOL',
        items: [
          'Artigos relacionados ao futebol.',
          'Itens do Athletico Paranaense.',
        ],
      },
      {
        id: 'brinquedos',
        title: 'BRINQUEDOS E DIVERSÃO',
        items: [
          'Arminha de brinquedo.',
          'Espada de brinquedo.',
          'Fantasias de super-heróis.',
        ],
      },
    ] satisfies GiftCategory[],
  },
  gallery: {
    sectionTitle: 'MOMENTOS DO CRAQUE',
    subtitle: '',
    /**
     * Caminho automático para as fotos 1, 2, 3 e 4:
     * Basta colocar os arquivos `1.jpg`, `2.jpg`, `3.jpg` e `4.jpg`
     * (ou .png / .webp / .jpeg) dentro da pasta `public/images/gallery/`.
     */
    autoSlots: [1, 2, 3, 4],
    photos: [] as GalleryPhoto[],
  },
  rsvp: {
    sectionTitle: 'VOCÊ VAI ENTRAR EM CAMPO COM A GENTE?',
    subtitle: 'Precisamos saber se podemos contar com você nessa comemoração!',
    submitLabel: 'CONFIRMAR RESPOSTA',
    updateLabel: 'ATUALIZAR RESPOSTA',
    successAttendingMessage:
      'ESCALAÇÃO CONFIRMADA! Obrigado por responder. Estamos esperando você para essa grande comemoração!',
    successNotAttendingMessage:
      'Poxa, sentiremos sua falta! Obrigado por avisar.',
  },
  footer: {
    headline: 'PREPARE O GRITO DE GOL! ESTAMOS ESPERANDO VOCÊ!',
    signature: 'Com carinho, família do Yuri.',
  },
} as const;
