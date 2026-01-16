import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (resets on function restart)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 5; // Max 5 bookings per IP per hour
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in ms

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return false;
  }
  
  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }
  
  entry.count++;
  return false;
}

// Validation functions
function validateName(name: string): { valid: boolean; error?: string } {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Nome é obrigatório' };
  }
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 100) {
    return { valid: false, error: 'Nome deve ter entre 2 e 100 caracteres' };
  }
  if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(trimmed)) {
    return { valid: false, error: 'Nome contém caracteres inválidos' };
  }
  return { valid: true };
}

function validatePhone(phone: string): { valid: boolean; error?: string } {
  if (!phone || typeof phone !== 'string') {
    return { valid: false, error: 'Telefone é obrigatório' };
  }
  // Brazilian phone format: +55 XX XXXXX-XXXX
  if (!/^\+\d{2}\s\d{2}\s\d{4,5}-\d{4}$/.test(phone)) {
    return { valid: false, error: 'Formato de telefone inválido (ex: +55 11 99999-9999)' };
  }
  return { valid: true };
}

function validateEmail(email: string): { valid: boolean; error?: string } {
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'E-mail é obrigatório' };
  }
  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { valid: false, error: 'Formato de e-mail inválido' };
  }
  return { valid: true };
}

function validateUUID(value: string, fieldName: string): { valid: boolean; error?: string } {
  if (!value || typeof value !== 'string') {
    return { valid: false, error: `${fieldName} é obrigatório` };
  }
  // UUID v4 format validation
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    return { valid: false, error: `${fieldName} inválido` };
  }
  return { valid: true };
}

function validateDate(dateStr: string): { valid: boolean; error?: string } {
  if (!dateStr || typeof dateStr !== 'string') {
    return { valid: false, error: 'Data é obrigatória' };
  }
  // YYYY-MM-DD format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { valid: false, error: 'Formato de data inválido' };
  }
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Data inválida' };
  }
  if (date < today) {
    return { valid: false, error: 'Data não pode ser no passado' };
  }
  // Max 30 days in advance
  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + 30);
  if (date > maxDate) {
    return { valid: false, error: 'Data não pode ser mais de 30 dias no futuro' };
  }
  return { valid: true };
}

function validateTime(timeStr: string): { valid: boolean; error?: string } {
  if (!timeStr || typeof timeStr !== 'string') {
    return { valid: false, error: 'Horário é obrigatório' };
  }
  // HH:MM:SS format
  if (!/^\d{2}:\d{2}:\d{2}$/.test(timeStr)) {
    return { valid: false, error: 'Formato de horário inválido' };
  }
  return { valid: true };
}

interface BookingRequest {
  name: string;
  phone: string;
  email: string;
  collaboratorId: string;
  serviceId: string;
  appointmentDate: string;
  appointmentTime: string;
  honeypot?: string; // Hidden field to catch bots
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }

  try {
    // Get client IP for rate limiting
    const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                     req.headers.get("x-real-ip") || 
                     "unknown";
    
    // Check rate limit
    if (isRateLimited(clientIP)) {
      console.log(`Rate limited IP: ${clientIP}`);
      return new Response(
        JSON.stringify({ error: "Muitas tentativas. Aguarde um momento antes de tentar novamente." }),
        { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const body: BookingRequest = await req.json();

    // Honeypot check - if filled, it's likely a bot
    if (body.honeypot) {
      console.log(`Honeypot triggered by IP: ${clientIP}`);
      // Return fake success to confuse bots
      return new Response(
        JSON.stringify({ success: true, message: "Agendamento realizado com sucesso!" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate all inputs
    const nameValidation = validateName(body.name);
    if (!nameValidation.valid) {
      return new Response(
        JSON.stringify({ error: nameValidation.error }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const phoneValidation = validatePhone(body.phone);
    if (!phoneValidation.valid) {
      return new Response(
        JSON.stringify({ error: phoneValidation.error }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const emailValidation = validateEmail(body.email);
    if (!emailValidation.valid) {
      return new Response(
        JSON.stringify({ error: emailValidation.error }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const collaboratorValidation = validateUUID(body.collaboratorId, 'Profissional');
    if (!collaboratorValidation.valid) {
      return new Response(
        JSON.stringify({ error: collaboratorValidation.error }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const serviceValidation = validateUUID(body.serviceId, 'Serviço');
    if (!serviceValidation.valid) {
      return new Response(
        JSON.stringify({ error: serviceValidation.error }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const dateValidation = validateDate(body.appointmentDate);
    if (!dateValidation.valid) {
      return new Response(
        JSON.stringify({ error: dateValidation.error }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const timeValidation = validateTime(body.appointmentTime);
    if (!timeValidation.valid) {
      return new Response(
        JSON.stringify({ error: timeValidation.error }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create Supabase client with service role for database operations
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify collaborator exists and is active
    const { data: collaborator, error: collabError } = await supabase
      .from("collaborators")
      .select("id, name, is_active")
      .eq("id", body.collaboratorId)
      .single();

    if (collabError || !collaborator || !collaborator.is_active) {
      return new Response(
        JSON.stringify({ error: "Profissional não encontrado ou indisponível" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Verify service exists and is active
    const { data: service, error: serviceError } = await supabase
      .from("services")
      .select("id, name, is_active")
      .eq("id", body.serviceId)
      .single();

    if (serviceError || !service || !service.is_active) {
      return new Response(
        JSON.stringify({ error: "Serviço não encontrado ou indisponível" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check if time slot is still available
    const { data: existingAppointment } = await supabase
      .from("appointments")
      .select("id")
      .eq("collaborator_id", body.collaboratorId)
      .eq("appointment_date", body.appointmentDate)
      .eq("appointment_time", body.appointmentTime)
      .neq("status", "cancelled")
      .single();

    if (existingAppointment) {
      return new Response(
        JSON.stringify({ error: "Este horário já está ocupado. Por favor, escolha outro." }),
        { status: 409, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create or update customer
    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .upsert(
        {
          name: body.name.trim(),
          phone: body.phone,
          email: body.email.toLowerCase().trim(),
        },
        {
          onConflict: "phone",
          ignoreDuplicates: false,
        }
      )
      .select()
      .single();

    if (customerError) {
      console.error("Error creating customer:", customerError);
      return new Response(
        JSON.stringify({ error: "Erro ao processar dados do cliente" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create appointment
    const { data: appointment, error: appointmentError } = await supabase
      .from("appointments")
      .insert({
        customer_id: customer.id,
        collaborator_id: body.collaboratorId,
        service_id: body.serviceId,
        appointment_date: body.appointmentDate,
        appointment_time: body.appointmentTime,
      })
      .select()
      .single();

    if (appointmentError) {
      console.error("Error creating appointment:", appointmentError);
      return new Response(
        JSON.stringify({ error: "Erro ao criar agendamento" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Booking created successfully: ${appointment.id} for customer ${customer.id}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Agendamento realizado com sucesso!",
        appointmentId: appointment.id,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in create-booking function:", error);
    return new Response(
      JSON.stringify({ error: "Erro interno do servidor" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
