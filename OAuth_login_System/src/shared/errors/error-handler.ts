import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { AppError, ErrorCode } from './app-error';
import { Prisma } from '@prisma/client';

export function errorHandler(
  error: FastifyError | AppError | Error,
  request: FastifyRequest,
  reply: FastifyReply
): void {
  // Handle known AppError instances
  if (error instanceof AppError) {
    reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      reply.status(409).send({
        error: {
          code: ErrorCode.ALREADY_EXISTS,
          message: 'A record with this value already exists',
          details: error.meta,
        },
      });
      return;
    }

    if (error.code === 'P2025') {
      reply.status(404).send({
        error: {
          code: ErrorCode.NOT_FOUND,
          message: 'Record not found',
        },
      });
      return;
    }
  }

  // Handle validation errors from Fastify
  if ((error as FastifyError).validation) {
    reply.status(400).send({
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details: (error as FastifyError).validation,
      },
    });
    return;
  }

  // Default error response
  const statusCode = (error as FastifyError).statusCode || 500;
  reply.status(statusCode).send({
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message: process.env.NODE_ENV === 'production' 
        ? 'Internal server error' 
        : error.message,
      ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
    },
  });
}
