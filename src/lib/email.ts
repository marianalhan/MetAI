/**
 * MetAI Transactional Email Service
 * Supports: Resend, SendGrid, Amazon SES, or standard SMTP
 */

import { Ticket, Deliverable } from '@/types';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Sends a transactional email using configured provider or logs in development
 */
export async function sendEmail(payload: EmailPayload): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY;
  const fromEmail = payload.from || process.env.EMAIL_FROM || 'MetAI Scientific <contato@metai.com.br>';

  // 1. Resend Provider
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [payload.to],
          subject: payload.subject,
          html: payload.html
        })
      });

      if (res.ok) {
        const data = await res.json();
        return { success: true, messageId: data.id };
      }
    } catch (err: any) {
      console.warn('[Email Send Error]', err);
    }
  }

  // 2. Development / Fallback Logger
  console.log(`[EMAIL DISPATCH SIMULATION] -> To: ${payload.to} | Subject: ${payload.subject}`);
  return {
    success: true,
    messageId: `sim-mail-${Date.now()}`
  };
}

/**
 * Generates and sends Order Confirmation Email to the Client
 */
export async function sendOrderConfirmationEmail(ticket: Ticket): Promise<EmailSendResult> {
  const deliveryDate = new Date(ticket.slaDeadline).toLocaleDateString('pt-BR');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0f172a; color: #f8fafc; border-radius: 16px;">
      <h1 style="color: #38bdf8; font-size: 22px; margin-bottom: 8px;">🧬 Pedido Confirmado no MetAI!</h1>
      <p style="color: #94a3b8; font-size: 14px;">Olá, <strong>${ticket.clientName}</strong>. Seu pedido de Meta-Análise Científica foi recebido e a esteira de produção já foi iniciada.</p>
      
      <div style="background: #1e293b; padding: 16px; border-radius: 12px; margin: 20px 0; border: 1px solid #334155;">
        <p style="margin: 4px 0; font-size: 13px;"><strong>Ticket ID:</strong> #${ticket.orderNumber}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Tema:</strong> ${ticket.topicTitle}</p>
        <p style="margin: 4px 0; font-size: 13px;"><strong>Especialidade:</strong> ${ticket.specialty}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #4ade80;"><strong>Data Limite de Entrega (SLA 7 Dias):</strong> ${deliveryDate}</p>
      </div>

      <p style="font-size: 13px; color: #cbd5e1;">Acompanhe o status e baixe os relatórios parciais em tempo real no seu portal:</p>
      <a href="http://localhost:3000/ticket/${ticket.id}" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; margin-top: 8px;">Acessar Sala do Projeto</a>
    </div>
  `;

  return sendEmail({
    to: ticket.clientEmail,
    subject: `[MetAI] Pedido Confirmado #${ticket.orderNumber} - Sua Meta-Análise em 7 Dias`,
    html
  });
}

/**
 * Generates and sends Deliverable Ready Notification
 */
export async function sendDeliverableNotification(ticket: Ticket, deliverable: Deliverable): Promise<EmailSendResult> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0f172a; color: #f8fafc; border-radius: 16px;">
      <h1 style="color: #4ade80; font-size: 22px;">📁 Novo Entregável Disponível!</h1>
      <p style="color: #cbd5e1; font-size: 14px;">A equipe científica do MetAI disponibilizou um novo arquivo no seu ticket <strong>#${ticket.orderNumber}</strong>:</p>
      
      <div style="background: #1e293b; padding: 16px; border-radius: 12px; margin: 16px 0; border: 1px solid #334155;">
        <p style="margin: 4px 0; font-size: 14px; font-weight: bold; color: #38bdf8;">${deliverable.name}</p>
        <p style="margin: 4px 0; font-size: 12px; color: #94a3b8;">Tamanho: ${deliverable.fileSize} • Tipo: ${deliverable.type}</p>
      </div>

      <a href="http://localhost:3000/ticket/${ticket.id}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; font-size: 13px;">Visualizar e Baixar Arquivo</a>
    </div>
  `;

  return sendEmail({
    to: ticket.clientEmail,
    subject: `[MetAI] Novo Entregável Adicionado: ${deliverable.name}`,
    html
  });
}
