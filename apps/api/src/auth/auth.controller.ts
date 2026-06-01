import { Body, Controller, Post } from '@nestjs/common';
import { loginSchema, registerSchema } from '@plantstreet/shared';
import { parseBody } from '../utils/parse-body';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(@Body() body: unknown) {
    const input = parseBody(registerSchema, body);
    return this.authService.register(input);
  }

  @Post('login')
  login(@Body() body: unknown) {
    const input = parseBody(loginSchema, body);
    return this.authService.login(input);
  }
}
