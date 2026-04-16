import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { fullName, email, phone, validationChannel } = await req.json();
    const validationCode = String(Math.floor(100000 + Math.random() * 900000));

    if (!email && validationChannel === 'email') {
      return new Response(JSON.stringify({ message: 'Email manquant pour notification email.' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    if (validationChannel === 'email') {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': Deno.env.get('BREVO_API_KEY') ?? '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sender: {
            name: Deno.env.get('BREVO_SENDER_NAME') ?? 'MUICE FINANCE',
            email: Deno.env.get('BREVO_SENDER_EMAIL') ?? 'noreply@example.com'
          },
          to: [{ email }],
          subject: 'Bienvenue chez MUICE Finance',
          htmlContent: `
            <h2>Bienvenue chez MUICE Finance</h2>
            <p>Bonjour ${fullName},</p>
            <p>Votre compte épargne a bien été créé.</p>
            <p>Votre code de validation est : <strong>${validationCode}</strong></p>
            <p>Canal sélectionné : ${validationChannel}</p>
          `
        })
      });

      if (!response.ok) {
        const text = await response.text();
        return new Response(JSON.stringify({ error: text }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    return new Response(JSON.stringify({ success: true, phone, validationCode }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Erreur inconnue' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
