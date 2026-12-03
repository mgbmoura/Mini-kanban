import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface DadosRedefinicaoSenha {
  email: string;
  nome: string;
  link: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly endpointBrevo = 'https://api.brevo.com/v3/smtp/email';

  constructor(private readonly configuracao: ConfigService) {}

  async enviarRedefinicaoSenha({ email, nome, link }: DadosRedefinicaoSenha): Promise<void> {
    const apiKey = this.configuracao.get<string>('BREVO_API_KEY');
    const remetente = this.configuracao.get<string>('MAIL_FROM');

    if (!apiKey || !remetente) {
      this.logger.warn(
        'BREVO_API_KEY ou MAIL_FROM não configurados; e-mail de redefinição de senha não enviado.',
      );
      return;
    }

    const resposta = await fetch(this.endpointBrevo, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Mini Kanban', email: remetente },
        to: [{ email, name: nome }],
        subject: 'Redefinição de Senha - Mini Kanban',
        htmlContent: this.montarHtmlRedefinicaoSenha(nome, link),
      }),
    });

    if (!resposta.ok) {
      const detalhes = await resposta.text();
      throw new Error(`Brevo respondeu ${resposta.status}: ${detalhes}`);
    }
  }

  private montarHtmlRedefinicaoSenha(nome: string, link: string): string {
    const nomeSeguro = this.escaparHtml(nome);
    const linkSeguro = this.escaparHtml(link);

    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Redefinição de Senha</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; }
        .header { text-align: center; margin-bottom: 30px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #7c3aed; color: #ffffff !important; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px; }
        .footer { font-size: 12px; color: #777; margin-top: 40px; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="color: #7c3aed;">Mini Kanban</h1>
        </div>
        <p>Olá, <strong>${nomeSeguro}</strong>,</p>
        <p>Você solicitou a redefinição de sua senha no Mini Kanban. Clique no botão abaixo para criar uma nova senha. Este link é válido por 1 hora.</p>
        <div style="text-align: center;">
            <a href="${linkSeguro}" class="button">Redefinir Senha</a>
        </div>
        <p>Se você não solicitou isso, pode ignorar este e-mail com segurança.</p>
        <div class="footer">
            <p>Este é um e-mail automático, por favor não responda.</p>
            <p>&copy; 2026 Mini Kanban - Desenvolvido por Marcelo Giulian.</p>
        </div>
    </div>
</body>
</html>`;
  }

  private escaparHtml(valor: string): string {
    return valor
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
