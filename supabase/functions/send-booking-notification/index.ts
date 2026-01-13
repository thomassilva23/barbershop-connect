import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface BookingNotificationRequest {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  collaboratorName: string;
  appointmentDate: string;
  appointmentTime: string;
  barbershopName: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      serviceName,
      collaboratorName,
      appointmentDate,
      appointmentTime,
      barbershopName,
    }: BookingNotificationRequest = await req.json();

    console.log("Received booking notification request:", {
      customerName,
      customerEmail,
      serviceName,
      collaboratorName,
      appointmentDate,
      appointmentTime,
    });

    // Format date for display
    const formattedDate = new Date(appointmentDate).toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Email content
    const emailSubject = `${barbershopName} - Agendamento`;
    const emailBody = `
Olá ${customerName}!

Seguem os dados de seu novo agendamento em nossa barbearia:

📋 Serviço: ${serviceName}
👤 Profissional: ${collaboratorName}
📅 Data: ${formattedDate}
🕐 Horário: ${appointmentTime}
📞 Telefone: ${customerPhone}

Ficaremos no seu aguardo, mas caso surja algum imprevisto, por favor, nos informe de imediato.

Obrigado pela atenção, até mais!
    `.trim();

    // FICTÍCIO: Simulating email sending
    // Em produção, usar Resend com RESEND_API_KEY
    console.log("=== SIMULAÇÃO DE E-MAIL ===");
    console.log("Para:", customerEmail);
    console.log("Assunto:", emailSubject);
    console.log("Corpo:", emailBody);
    console.log("=== FIM E-MAIL ===");

    // FICTÍCIO: Simulating WhatsApp message
    // Em produção, usar API do WhatsApp Business (Twilio, MessageBird, etc.)
    const whatsappMessage = `🔔 *${barbershopName} - Confirmação de Agendamento*

Olá ${customerName}! Seu agendamento foi confirmado:

📋 *Serviço:* ${serviceName}
👤 *Profissional:* ${collaboratorName}
📅 *Data:* ${formattedDate}
🕐 *Horário:* ${appointmentTime}

Ficaremos no seu aguardo!`;

    console.log("=== SIMULAÇÃO DE WHATSAPP ===");
    console.log("Para:", customerPhone);
    console.log("Mensagem:", whatsappMessage);
    console.log("=== FIM WHATSAPP ===");

    return new Response(
      JSON.stringify({
        success: true,
        message: "Notificações enviadas com sucesso (simulação)",
        emailSent: true,
        whatsappSent: true,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-booking-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
