import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { trafficData, logFileContent, logFileName } = await req.json();

    if (!trafficData && !logFileContent) {
      return new Response(
        JSON.stringify({ error: "Please provide traffic data or a log file to scan." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI service not configured." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let inputDescription = "";
    if (trafficData) inputDescription += `Traffic/Network Data:\n${trafficData}\n`;
    if (logFileContent) inputDescription += `Log File (${logFileName || "unknown"}):\n${logFileContent}\n`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are a cybersecurity DDoS and intrusion detection AI. Analyze the given network traffic data or server logs for indicators of DDoS attacks, brute-force attempts, port scanning, unusual traffic spikes, and intrusion patterns.

Respond ONLY with valid JSON in this exact format:
{
  "label": "Malicious" | "Safe" | "Suspicious",
  "confidence": 0.0 to 1.0,
  "details": "Brief explanation of findings"
}

Be precise and technical in your analysis.`
          },
          {
            role: "user",
            content: `Analyze the following for DDoS/intrusion threats:\n\n${inputDescription}`
          }
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) throw new Error(`AI API returned ${response.status}`);

    const aiResult = await response.json();
    const content = aiResult.choices?.[0]?.message?.content || "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Failed to parse AI response");
    const parsed = JSON.parse(jsonMatch[0]);

    return new Response(
      JSON.stringify({
        label: parsed.label || "Suspicious",
        confidence: parsed.confidence || 0.5,
        details: parsed.details || "Analysis complete.",
        timestamp: new Date().toISOString(),
        module: "ddos",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("DDoS scan error:", error);
    const errorMessage = error instanceof Error ? error.message : "Scan failed";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
