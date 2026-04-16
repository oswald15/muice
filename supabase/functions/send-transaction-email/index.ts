import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { clientName, email, transactionType, amount } = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ success: true, skipped: true, reason: 'Client sans email' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const typeLabel = transactionType === 'deposit' ? 'dépôt' : 'retrait';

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
        subject: `Notification de ${typeLabel} MUICE`,
        htmlContent: `
          <h2>MUICE Finance</h2>
          <p>Bonjour ${clientName},</p>
          <p>Votre ${typeLabel} de <strong>${Number(amount).toLocaleString('fr-FR')} FCFA</strong> a été enregistré.</p>
          <p>Merci pour votre confiance.</p>
        `
      })
    });

    if (!response.ok) {
      const text = await response.text();
      return new Response(JSON.stringify({ error: text }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Erreur inconnue' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
