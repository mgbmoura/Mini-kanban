import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ComentariosService } from './comentarios.service';

const taskMock = {
  findUnique: jest.fn(),
};

const commentMock = {
  create: jest.fn(),
  findMany: jest.fn(),
  findUnique: jest.fn(),
  delete: jest.fn(),
};

const prismaMock = {
  task: taskMock,
  comment: commentMock,
} as unknown as PrismaService;

const comentarioDbMock = {
  id: 'comentario-1',
  content: 'Comentário de teste',
  userId: 'usuario-1',
  taskId: 'tarefa-1',
  createdAt: new Date('2026-01-01T12:00:00Z'),
  user: {
    name: 'Marcelo Giulian',
    avatarUrl: 'https://www.gravatar.com/avatar/123?d=retro',
  },
};

describe('ComentariosService', () => {
  let service: ComentariosService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ComentariosService(prismaMock);
  });

  it('deve criar e formatar comentário em tarefa do próprio usuário', async () => {
    taskMock.findUnique.mockResolvedValue({ userId: 'usuario-1' });
    commentMock.create.mockResolvedValue(comentarioDbMock);

    const resultado = await service.criar('tarefa-1', 'usuario-1', 'Comentário de teste');

    expect(resultado).toEqual({
      id: comentarioDbMock.id,
      content: comentarioDbMock.content,
      userId: comentarioDbMock.userId,
      userName: comentarioDbMock.user.name,
      userAvatar: comentarioDbMock.user.avatarUrl,
      createdAt: comentarioDbMock.createdAt,
      taskId: comentarioDbMock.taskId,
    });
  });

  it('deve impedir criação de comentário em tarefa de outro usuário', async () => {
    taskMock.findUnique.mockResolvedValue({ userId: 'usuario-1' });

    await expect(
      service.criar('tarefa-1', 'outro-usuario', 'Tentativa indevida'),
    ).rejects.toThrow(NotFoundException);
    expect(commentMock.create).not.toHaveBeenCalled();
  });

  it('deve listar comentários formatados de uma tarefa do usuário', async () => {
    taskMock.findUnique.mockResolvedValue({ userId: 'usuario-1' });
    commentMock.findMany.mockResolvedValue([comentarioDbMock]);

    const resultado = await service.listarPorTarefa('tarefa-1', 'usuario-1');

    expect(resultado).toHaveLength(1);
    expect(resultado[0].userName).toBe('Marcelo Giulian');
  });

  it('deve impedir listagem de comentários de tarefa de outro usuário', async () => {
    taskMock.findUnique.mockResolvedValue({ userId: 'usuario-1' });

    await expect(service.listarPorTarefa('tarefa-1', 'outro-usuario')).rejects.toThrow(
      NotFoundException,
    );
    expect(commentMock.findMany).not.toHaveBeenCalled();
  });

  it('deve remover comentário do próprio autor', async () => {
    commentMock.findUnique.mockResolvedValue(comentarioDbMock);
    commentMock.delete.mockResolvedValue(comentarioDbMock);

    const resultado = await service.remover('comentario-1', 'usuario-1');

    expect(resultado).toEqual(comentarioDbMock);
    expect(commentMock.delete).toHaveBeenCalledWith({ where: { id: 'comentario-1' } });
  });

  it('deve impedir remoção de comentário inexistente', async () => {
    commentMock.findUnique.mockResolvedValue(null);

    await expect(service.remover('inexistente', 'usuario-1')).rejects.toThrow(NotFoundException);
  });

  it('deve impedir remoção de comentário de outro autor', async () => {
    commentMock.findUnique.mockResolvedValue(comentarioDbMock);

    await expect(service.remover('comentario-1', 'outro-usuario')).rejects.toThrow(
      ForbiddenException,
    );
    expect(commentMock.delete).not.toHaveBeenCalled();
  });
});
