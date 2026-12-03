import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { EmailService } from '../email/email.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { AutenticacaoService } from './autenticacao.service';

const usuariosServiceMock = {
  buscarPorEmail: jest.fn(),
  salvarTokenRedefinicao: jest.fn(),
  buscarPorTokenRedefinicaoValido: jest.fn(),
  redefinirSenha: jest.fn(),
};

const jwtServiceMock = {
  sign: jest.fn(),
};

const emailServiceMock = {
  enviarRedefinicaoSenha: jest.fn(),
};

const configServiceMock = {
  getOrThrow: jest.fn(),
};

const usuarioMock = {
  id: 'usuario-1',
  name: 'Marcelo Giulian',
  email: 'marcelo@exemplo.com',
  password: 'hash-da-senha',
  avatarUrl: 'https://www.gravatar.com/avatar/123?d=retro',
};

describe('AutenticacaoService', () => {
  let service: AutenticacaoService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AutenticacaoService(
      usuariosServiceMock as unknown as UsuariosService,
      jwtServiceMock as unknown as JwtService,
      emailServiceMock as unknown as EmailService,
      configServiceMock as unknown as ConfigService,
    );
  });

  it('deve autenticar usuário com credenciais válidas', async () => {
    usuariosServiceMock.buscarPorEmail.mockResolvedValue(usuarioMock);
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
    jwtServiceMock.sign.mockReturnValue('token-jwt');

    const resultado = await service.entrar({
      email: 'marcelo@exemplo.com',
      password: 'SenhaSegura123',
    });

    expect(resultado).toEqual({
      accessToken: 'token-jwt',
      user: {
        id: usuarioMock.id,
        name: usuarioMock.name,
        email: usuarioMock.email,
        avatarUrl: usuarioMock.avatarUrl,
      },
    });
  });

  it('deve rejeitar login com e-mail inexistente', async () => {
    usuariosServiceMock.buscarPorEmail.mockResolvedValue(null);

    await expect(
      service.entrar({ email: 'desconhecido@exemplo.com', password: '123' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve rejeitar login com senha incorreta', async () => {
    usuariosServiceMock.buscarPorEmail.mockResolvedValue(usuarioMock);
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

    await expect(
      service.entrar({ email: 'marcelo@exemplo.com', password: 'errada' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve encerrar silenciosamente quando o e-mail de recuperação não existir', async () => {
    usuariosServiceMock.buscarPorEmail.mockResolvedValue(null);

    await service.solicitarRedefinicaoSenha({ email: 'naoexiste@exemplo.com' });

    expect(usuariosServiceMock.salvarTokenRedefinicao).not.toHaveBeenCalled();
    expect(emailServiceMock.enviarRedefinicaoSenha).not.toHaveBeenCalled();
  });

  it('deve salvar hash SHA-256 do token e enviar e-mail de redefinição', async () => {
    usuariosServiceMock.buscarPorEmail.mockResolvedValue(usuarioMock);
    configServiceMock.getOrThrow.mockReturnValue('https://mini-kanban-three.vercel.app/');
    usuariosServiceMock.salvarTokenRedefinicao.mockResolvedValue(undefined);
    emailServiceMock.enviarRedefinicaoSenha.mockResolvedValue(undefined);

    await service.solicitarRedefinicaoSenha({ email: 'MARCELO@EXEMPLO.COM' });

    expect(usuariosServiceMock.salvarTokenRedefinicao).toHaveBeenCalledTimes(1);
    const [emailSalvo, tokenHashSalvo, expiraEm] =
      usuariosServiceMock.salvarTokenRedefinicao.mock.calls[0];
    expect(emailSalvo).toBe(usuarioMock.email);
    expect(tokenHashSalvo).toMatch(/^[a-f0-9]{64}$/);
    expect(expiraEm).toBeInstanceOf(Date);

    expect(emailServiceMock.enviarRedefinicaoSenha).toHaveBeenCalledWith(
      expect.objectContaining({
        email: usuarioMock.email,
        nome: usuarioMock.name,
        link: expect.stringMatching(
          /^https:\/\/mini-kanban-three\.vercel\.app\/reset-password\?token=[a-f0-9]{64}$/,
        ),
      }),
    );

    const { link } = emailServiceMock.enviarRedefinicaoSenha.mock.calls[0][0];
    const tokenEnviado = new URL(link).searchParams.get('token')!;
    const hashEsperado = crypto.createHash('sha256').update(tokenEnviado).digest('hex');
    expect(tokenHashSalvo).toBe(hashEsperado);
  });

  it('deve redefinir a senha quando o token for válido', async () => {
    const tokenBruto = 'token-valido-123';
    const hashEsperado = crypto.createHash('sha256').update(tokenBruto).digest('hex');
    usuariosServiceMock.buscarPorTokenRedefinicaoValido.mockResolvedValue(usuarioMock);
    usuariosServiceMock.redefinirSenha.mockResolvedValue(undefined);

    await service.redefinirSenha({ token: tokenBruto, password: 'NovaSenha123!' });

    expect(usuariosServiceMock.buscarPorTokenRedefinicaoValido).toHaveBeenCalledWith(hashEsperado);
    expect(usuariosServiceMock.redefinirSenha).toHaveBeenCalledWith(
      usuarioMock.id,
      'NovaSenha123!',
    );
  });

  it('deve rejeitar redefinição quando o token for inválido ou expirado', async () => {
    usuariosServiceMock.buscarPorTokenRedefinicaoValido.mockResolvedValue(null);

    await expect(
      service.redefinirSenha({ token: 'token-expirado', password: 'NovaSenha123!' }),
    ).rejects.toThrow(BadRequestException);
  });
});
