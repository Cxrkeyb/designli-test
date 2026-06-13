import { applyDecorators } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

export const AuthControllerDocs = () => applyDecorators(ApiTags('Auth'));

export const loginDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Iniciar sesión y obtener un JWT' }),
    ApiResponse({ status: 201, description: 'Login exitoso' }),
    ApiResponse({ status: 401, description: 'Credenciales inválidas' }),
  );

export const registerDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Registrar un nuevo usuario y obtener un JWT' }),
    ApiResponse({ status: 201, description: 'Usuario creado' }),
    ApiResponse({ status: 409, description: 'El email ya está registrado' }),
  );

export const profileDocs = () =>
  applyDecorators(
    ApiOperation({ summary: 'Obtener el perfil del usuario autenticado' }),
  );
