import { SELLER as S, SHIPPING } from "./shop"

// Copy of the terms (/termos) and privacy (/privacidade) pages, rendered by
// pages/Legal.jsx. Each section is a list of blocks: a string is a paragraph,
// { list } a bulleted list, { table } rows of [label, value]. Text may hold
// [links](url): internal ones start with "/".
//
// Section ids are anchors linked from elsewhere: /termos#envio (item page) and
// /termos#devolucoes (Stripe checkout).

const UPDATED = { pt: "Última atualização: 19 de dezembro de 2026", en: "Last updated: 19 December 2026" }

const mail = `[${S.email}](mailto:${S.email})`
const shippingTable = lang => SHIPPING.map(s => [s[lang], `${s.price} €`])

const LIVRO = "https://www.livroreclamacoes.pt/Inicio/"

export const LEGAL = {
  termos: {
    pt: {
      title: "Termos e Condições",
      updated: UPDATED.pt,
      sections: [
        {
          id: "vendedor",
          title: "1. Quem vende",
          blocks: [
            `As peças apresentadas em conceicaofernandes.com são feitas à mão e vendidas por ${S.name}, artesã, com o NIF ${S.nif} e morada em ${S.address}. Contacto: ${mail}.`,
            "Ao comprar, aceita estes termos. Leia-os antes de concluir o pagamento.",
          ],
        },
        {
          id: "pecas",
          title: "2. As peças",
          blocks: [{
            list: [
              "Cada peça é única e feita à mão em couro reutilizado. As pequenas variações de cor, textura e acabamento fazem parte do material e do trabalho manual e não são defeitos.",
              "As fotografias e as medidas (altura × largura) procuram ser fiéis à peça, mas as cores podem variar ligeiramente de ecrã para ecrã.",
              "Há uma só unidade de cada peça. Se duas pessoas tentarem comprá-la ao mesmo tempo, fica com ela quem concluir o pagamento primeiro.",
            ],
          }],
        },
        {
          id: "precos",
          title: "3. Preços e pagamento",
          blocks: [{
            list: [
              "Os preços estão em euros.",
              "Aos preços acrescem os portes de envio (ponto 4), que são mostrados antes de pagar.",
              "O pagamento é feito na página segura da Stripe, por cartão, Apple Pay, Google Pay ou MB WAY. A artesã não tem acesso aos dados do seu cartão ou conta.",
              "A compra fica concluída quando o pagamento é confirmado. Recebe por email o recibo do pagamento e, depois, a fatura.",
            ],
          }],
        },
        {
          id: "envio",
          title: "4. Envio",
          blocks: [
            "Enviamos para Portugal (continente, Açores e Madeira) e para os restantes países da União Europeia. Os portes, por encomenda, são:",
            { table: shippingTable("pt") },
            {
              list: [
                "No pagamento, escolha a tarifa do país da morada de entrega. Se a tarifa escolhida não corresponder à morada e tiver pago a menos, contactamo-lo para pagar a diferença antes do envio; se não o fizer em 5 dias úteis, a compra é cancelada e o valor reembolsado na totalidade. Se tiver pago a mais, devolvemos a diferença.",
                `A peça é enviada até ${S.dispatchDays} dias úteis depois de o pagamento ser confirmado, por correio registado ou transportadora, com número de seguimento, que lhe enviamos por email.`,
                "Prazos de entrega indicativos depois do envio, com base nos prazos dos CTT: cerca de 3 dias úteis no continente, 5 na Madeira, 7 a 15 nos Açores e 5 nos restantes países da União Europeia. A entrega é sempre feita no prazo máximo de 30 dias após a compra.",
                "Até ser entregue, a peça viaja por conta e risco da artesã. Se se perder ou chegar danificada, contacte-nos.",
              ],
            },
          ],
        },
        {
          id: "devolucoes",
          title: "5. Direito de livre resolução (devoluções)",
          blocks: [
            "Pode desistir da compra no prazo de 14 dias a contar do dia em que recebe a peça, sem ter de indicar o motivo.",
            {
              list: [
                `Para desistir, envie-nos uma declaração clara nesse sentido para ${mail}. Pode usar o modelo de formulário no fim desta página, mas não é obrigatório.`,
                `Depois, devolva a peça para ${S.address} no prazo de 14 dias a contar da data em que nos comunicou a desistência. Os portes da devolução ficam a seu cargo; recomendamos um envio registado e com seguro.`,
                "Reembolsamos todos os pagamentos recebidos, incluindo os portes de envio, no prazo de 14 dias a contar da data em que nos comunicou a desistência, pelo mesmo meio de pagamento que usou. Podemos reter o reembolso até recebermos a peça ou até nos enviar o comprovativo de que a enviou, o que acontecer primeiro.",
                "A peça deve ser devolvida em bom estado. Só é responsável pela desvalorização que resulte de a manusear para além do necessário para verificar a sua natureza, características e funcionamento.",
              ],
            },
          ],
        },
        {
          id: "garantia",
          title: "6. Garantia",
          blocks: [
            `As peças têm a garantia legal de conformidade de 3 anos a contar da entrega. Se encontrar um defeito, contacte-nos para ${mail}.`,
          ],
        },
        {
          id: "reclamacoes",
          title: "7. Reclamações e litígios",
          blocks: [{
            list: [
              `Pode apresentar uma reclamação no [Livro de Reclamações Eletrónico](${LIVRO}).`,
              `Em caso de litígio, pode recorrer a uma entidade de resolução alternativa de litígios de consumo: [${S.ral.name}](${S.ral.url}). Mais informações no [Portal do Consumidor](https://www.consumidor.gov.pt).`,
              "Estes termos regem-se pela lei portuguesa, sem prejuízo das normas de proteção do consumidor do país onde reside.",
            ],
          }],
        },
        {
          id: "dados",
          title: "8. Dados pessoais",
          blocks: ["O modo como tratamos os seus dados está descrito na [Política de Privacidade](/privacidade)."],
        },
        {
          id: "formulario",
          title: "Modelo de formulário de livre resolução",
          blocks: [
            "(Só deve preencher e enviar este formulário se quiser desistir da compra.)",
            {
              list: [
                `Para: ${S.name}, ${S.address}, ${S.email}`,
                "Pela presente comunico que desisto do meu contrato de compra e venda do seguinte bem: …",
                "Encomendado em … / recebido em …",
                "Nome do consumidor: …",
                "Morada do consumidor: …",
                "Assinatura do consumidor (só se este formulário for enviado em papel): …",
                "Data: …",
              ],
            },
          ],
        },
      ],
    },

    en: {
      title: "Terms and Conditions",
      updated: UPDATED.en,
      sections: [
        {
          id: "vendedor",
          title: "1. Who sells",
          blocks: [
            `The pieces shown on conceicaofernandes.com are handmade and sold by ${S.name}, artisan, Portuguese tax number (NIF) ${S.nif}, address ${S.address}. Contact: ${mail}.`,
            "By buying, you accept these terms. Please read them before completing the payment. This is a translation; if the two differ, the Portuguese version prevails.",
          ],
        },
        {
          id: "pecas",
          title: "2. The pieces",
          blocks: [{
            list: [
              "Each piece is one of a kind and handmade in reused leather. Small variations in colour, texture and finish come from the material and the handwork and are not defects.",
              "Photos and measurements (height × width) aim to be true to the piece, but colours may look slightly different from screen to screen.",
              "There is only one of each piece. If two people try to buy it at the same time, it goes to whoever completes the payment first.",
            ],
          }],
        },
        {
          id: "precos",
          title: "3. Prices and payment",
          blocks: [{
            list: [
              "Prices are in euros.",
              "Shipping (section 4) is added to the price and shown before you pay.",
              "Payment is made on Stripe's secure page, by card, Apple Pay, Google Pay or MB WAY. The artisan never sees your card or account details.",
              "The purchase is complete once the payment is confirmed. You'll receive the payment receipt by email, followed by the invoice.",
            ],
          }],
        },
        {
          id: "envio",
          title: "4. Shipping",
          blocks: [
            "We ship to Portugal (mainland, Azores and Madeira) and to the other European Union countries. Shipping costs per order are:",
            { table: shippingTable("en") },
            {
              list: [
                "At checkout, choose the rate for the country of the delivery address. If the rate you choose doesn't match the address and you paid less, we'll contact you to pay the difference before shipping; if it isn't paid within 5 working days, the purchase is cancelled and fully refunded. If you paid more, we refund the difference.",
                `The piece is posted within ${S.dispatchDays} working days of the payment being confirmed, by registered post or courier, with a tracking number that we send you by email.`,
                "Approximate delivery times once posted, based on CTT (Portuguese post) times: about 3 working days in mainland Portugal, 5 to Madeira, 7 to 15 to the Azores and 5 to other European Union countries. Delivery always takes place within 30 days of the purchase.",
                "Until it's delivered, the piece travels at the artisan's risk. If it's lost or arrives damaged, please contact us.",
              ],
            },
          ],
        },
        {
          id: "devolucoes",
          title: "5. Right of withdrawal (returns)",
          blocks: [
            "You may withdraw from the purchase within 14 days of the day you receive the piece, without giving any reason.",
            {
              list: [
                `To withdraw, send us a clear statement saying so to ${mail}. You may use the model form at the end of this page, but you don't have to.`,
                `Then return the piece to ${S.address} within 14 days of telling us you're withdrawing. You pay the cost of returning it; we recommend registered, insured post.`,
                "We refund all payments received, including the shipping cost, within 14 days of being told of your withdrawal, using the same payment method you used. We may withhold the refund until we receive the piece or until you send us proof that you've posted it, whichever comes first.",
                "The piece must be returned in good condition. You're only liable for any loss in value caused by handling it beyond what's needed to establish its nature, characteristics and functioning.",
              ],
            },
          ],
        },
        {
          id: "garantia",
          title: "6. Guarantee",
          blocks: [
            `The pieces carry the 3-year legal guarantee of conformity from delivery. If you find a defect, please contact us at ${mail}.`,
          ],
        },
        {
          id: "reclamacoes",
          title: "7. Complaints and disputes",
          blocks: [{
            list: [
              `You can file a complaint in the [Electronic Complaints Book (Livro de Reclamações)](${LIVRO}).`,
              `In case of a dispute, you can turn to an alternative consumer dispute resolution body: [${S.ral.name}](${S.ral.url}). More information on the [Portuguese Consumer Portal](https://www.consumidor.gov.pt).`,
              "These terms are governed by Portuguese law, without prejudice to the consumer protection rules of the country where you live.",
            ],
          }],
        },
        {
          id: "dados",
          title: "8. Personal data",
          blocks: ["How we handle your data is described in the [Privacy Policy](/privacidade)."],
        },
        {
          id: "formulario",
          title: "Model withdrawal form",
          blocks: [
            "(Only fill in and send this form if you wish to withdraw from the purchase.)",
            {
              list: [
                `To: ${S.name}, ${S.address}, ${S.email}`,
                "I hereby give notice that I withdraw from my contract of sale of the following goods: …",
                "Ordered on … / received on …",
                "Name of consumer: …",
                "Address of consumer: …",
                "Signature of consumer (only if this form is sent on paper): …",
                "Date: …",
              ],
            },
          ],
        },
      ],
    },
  },

  privacidade: {
    pt: {
      title: "Política de Privacidade",
      updated: UPDATED.pt,
      sections: [
        {
          id: "responsavel",
          title: "1. Quem é responsável pelos seus dados",
          blocks: [`${S.name}, ${S.address}. Contacto: ${mail}.`],
        },
        {
          id: "dados",
          title: "2. Que dados recolhemos",
          blocks: [{
            list: [
              "Quando compra: nome, email, telefone, morada de entrega e de faturação, a peça comprada e o valor pago.",
              "Os dados de pagamento (cartão, MB WAY, Apple Pay, Google Pay) são tratados diretamente pela Stripe. Nós não os vemos nem os guardamos.",
              "Quando nos contacta por email ou nas redes sociais: o que nos enviar.",
            ],
          }],
        },
        {
          id: "finalidades",
          title: "3. Para que os usamos",
          blocks: [{
            list: [
              "Para processar a sua compra, enviar a peça e falar consigo sobre a encomenda (execução do contrato).",
              "Para emitir a fatura e cumprir obrigações fiscais e legais (obrigação legal).",
              "Para responder às suas mensagens (diligências a seu pedido).",
              "Não enviamos publicidade nem vendemos ou cedemos os seus dados para fins comerciais.",
            ],
          }],
        },
        {
          id: "partilha",
          title: "4. Com quem os partilhamos",
          blocks: [{
            list: [
              "Stripe (Stripe Payments Europe, Ltd., Irlanda), que processa os pagamentos. A Stripe também trata alguns dados por conta própria, por exemplo para prevenir fraude, segundo a sua [política de privacidade](https://stripe.com/privacy).",
              "Os CTT ou a transportadora que entregar a encomenda: nome, morada e telefone.",
              "A contabilista, para a faturação.",
              "Alguns destes serviços podem transferir dados para fora da União Europeia (por exemplo, a Stripe para os Estados Unidos), sempre com as garantias previstas no RGPD.",
            ],
          }],
        },
        {
          id: "conservacao",
          title: "5. Durante quanto tempo",
          blocks: [
            "Os dados de faturação são guardados durante 10 anos, como exige a lei fiscal. Os restantes dados da encomenda são guardados enquanto durar a garantia (3 anos) e eventuais reclamações. As mensagens são apagadas quando deixam de ser necessárias.",
          ],
        },
        {
          id: "direitos",
          title: "6. Os seus direitos",
          blocks: [
            `Pode pedir o acesso aos seus dados, a sua correção ou eliminação, a limitação do tratamento ou a portabilidade, e opor-se ao tratamento, escrevendo para ${mail}. Pode também apresentar reclamação à [Comissão Nacional de Proteção de Dados](https://www.cnpd.pt).`,
          ],
        },
        {
          id: "site",
          title: "7. Este site e cookies",
          blocks: [{
            list: [
              "Este site não usa cookies nem ferramentas de estatística ou publicidade.",
              "O tipo de letra é carregado do Google Fonts, o que faz o seu navegador enviar o seu endereço IP à Google.",
              "O site está alojado no GitHub Pages (GitHub, Inc.), que regista os endereços IP dos visitantes por razões de segurança.",
              "A página de pagamento é da Stripe e usa os cookies próprios necessários ao pagamento e à prevenção de fraude.",
            ],
          }],
        },
      ],
    },

    en: {
      title: "Privacy Policy",
      updated: UPDATED.en,
      sections: [
        {
          id: "responsavel",
          title: "1. Who is responsible for your data",
          blocks: [`${S.name}, ${S.address}. Contact: ${mail}.`],
        },
        {
          id: "dados",
          title: "2. What data we collect",
          blocks: [{
            list: [
              "When you buy: name, email, phone, delivery and billing address, the piece bought and the amount paid.",
              "Payment details (card, MB WAY, Apple Pay, Google Pay) are handled directly by Stripe. We never see or store them.",
              "When you contact us by email or on social media: whatever you send us.",
            ],
          }],
        },
        {
          id: "finalidades",
          title: "3. What we use it for",
          blocks: [{
            list: [
              "To process your purchase, send the piece and talk to you about the order (performance of the contract).",
              "To issue the invoice and meet tax and legal obligations (legal obligation).",
              "To reply to your messages (steps taken at your request).",
              "We don't send advertising, and we don't sell or share your data for commercial purposes.",
            ],
          }],
        },
        {
          id: "partilha",
          title: "4. Who we share it with",
          blocks: [{
            list: [
              "Stripe (Stripe Payments Europe, Ltd., Ireland), which processes payments. Stripe also handles some data on its own account, for example to prevent fraud, under its [privacy policy](https://stripe.com/privacy).",
              "CTT or the courier delivering the order: name, address and phone number.",
              "The accountant, for invoicing.",
              "Some of these services may transfer data outside the European Union (for example, Stripe to the United States), always with the safeguards required by the GDPR.",
            ],
          }],
        },
        {
          id: "conservacao",
          title: "5. How long we keep it",
          blocks: [
            "Billing data is kept for 10 years, as tax law requires. Other order data is kept for the length of the guarantee (3 years) and any complaints. Messages are deleted once they're no longer needed.",
          ],
        },
        {
          id: "direitos",
          title: "6. Your rights",
          blocks: [
            `You can ask to access, correct or delete your data, restrict or object to its processing, or receive it in a portable format, by writing to ${mail}. You can also complain to the Portuguese data protection authority, the [CNPD](https://www.cnpd.pt).`,
          ],
        },
        {
          id: "site",
          title: "7. This site and cookies",
          blocks: [{
            list: [
              "This site uses no cookies and no analytics or advertising tools.",
              "The typeface is loaded from Google Fonts, which makes your browser send your IP address to Google.",
              "The site is hosted on GitHub Pages (GitHub, Inc.), which logs visitors' IP addresses for security purposes.",
              "The payment page belongs to Stripe and uses its own cookies, needed for the payment and to prevent fraud.",
            ],
          }],
        },
      ],
    },
  },
}
