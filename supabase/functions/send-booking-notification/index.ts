import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Secret for authenticating internal calls (from database trigger)
const FUNCTION_SECRET = Deno.env.get("NOTIFICATION_FUNCTION_SECRET");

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

  // Authenticate request - only allow calls with valid function secret
  // This prevents unauthorized direct calls to the function
  const authHeader = req.headers.get("Authorization");
  const providedSecret = authHeader?.replace("Bearer ", "");
  
  // SECURITY: Always require valid authentication - no backward compatibility mode
  // The secret must be configured for this function to work
  if (!FUNCTION_SECRET || providedSecret !== FUNCTION_SECRET) {
    console.warn("Unauthorized notification request - missing or invalid secret");
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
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

    // Log minimal info to avoid PII exposure in logs
    console.log("Processing booking notification for appointment");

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
    // Avoid logging PII - only log that notification was processed
    console.log("Email notification simulated for appointment");

    // FICTÍCIO: Simulating WhatsApp message
    // Em produção, usar API do WhatsApp Business (Twilio, MessageBird, etc.)
    console.log("WhatsApp notification simulated for appointment");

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
