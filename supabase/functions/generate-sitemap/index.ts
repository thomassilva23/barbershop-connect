import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/xml; charset=utf-8",
};

interface SitemapUrl {
  loc: string;
  lastmod: string;
  changefreq: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: string;
}

const generateSitemapXml = (urls: SitemapUrl[]): string => {
  const urlElements = urls
    .map(
      (url) => `
  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urlElements}
</urlset>`;
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the base URL from request or environment
    const requestUrl = new URL(req.url);
    const baseUrl = requestUrl.searchParams.get("baseUrl") || 
                    Deno.env.get("SITE_URL") || 
                    `${requestUrl.protocol}//${requestUrl.host}`;

    const today = new Date().toISOString().split("T")[0];

    // Static pages
    const urls: SitemapUrl[] = [
      {
        loc: baseUrl,
        lastmod: today,
        changefreq: "daily",
        priority: "1.0",
      },
      {
        loc: `${baseUrl}/#sobre`,
        lastmod: today,
        changefreq: "weekly",
        priority: "0.8",
      },
      {
        loc: `${baseUrl}/#servicos`,
        lastmod: today,
        changefreq: "weekly",
        priority: "0.9",
      },
      {
        loc: `${baseUrl}/#equipe`,
        lastmod: today,
        changefreq: "weekly",
        priority: "0.7",
      },
      {
        loc: `${baseUrl}/#agendamento`,
        lastmod: today,
        changefreq: "daily",
        priority: "0.9",
      },
      {
        loc: `${baseUrl}/#localizacao`,
        lastmod: today,
        changefreq: "monthly",
        priority: "0.8",
      },
    ];

    // Fetch dynamic services for sitemap
    const { data: services } = await supabase
      .from("services")
      .select("id, name, updated_at")
      .eq("is_active", true);

    if (services && services.length > 0) {
      services.forEach((service) => {
        urls.push({
          loc: `${baseUrl}/#servico-${service.id}`,
          lastmod: service.updated_at?.split("T")[0] || today,
          changefreq: "weekly",
          priority: "0.6",
        });
      });
    }

    // Fetch collaborators for sitemap
    const { data: collaborators } = await supabase
      .from("collaborators")
      .select("id, name, updated_at")
      .eq("is_active", true);

    if (collaborators && collaborators.length > 0) {
      collaborators.forEach((collaborator) => {
        urls.push({
          loc: `${baseUrl}/#barbeiro-${collaborator.id}`,
          lastmod: collaborator.updated_at?.split("T")[0] || today,
          changefreq: "weekly",
          priority: "0.6",
        });
      });
    }

    const sitemap = generateSitemapXml(urls);

    return new Response(sitemap, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return new Response(
      JSON.stringify({ error: "Failed to generate sitemap" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
